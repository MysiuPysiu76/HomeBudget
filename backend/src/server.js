const path = require('node:path');
require('dotenv').config({path: path.resolve(__dirname, '../.env')});
const bcrypt = require('bcrypt');
const express = require('express');
const session = require('express-session');
const pool = require('./dbPool');
const SessionStore = require('./SessionStore');

const app = express();
const port = Number(process.env.PORT || 3000);
const sessionSecret = process.env.SESSION_SECRET;
const sessionStore = new SessionStore(pool);

checkEnv();

const expiredSessionCleanup = setInterval(() => {
    pool.execute('DELETE FROM sessions WHERE expires_at <= ?', [Date.now()]).catch(e => console.error(e.message));
}, 60 * 60 * 1000);
expiredSessionCleanup.unref();

app.use(express.json());
app.use(session({
    name: 'homebudget.sid',
    secret: sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 24 * 60 * 60 * 1000,
    }
}));

function publicUser(user) {
    return {
        name: user.name, lastname: user.lastname, currency: user.currency || 'PLN',
    };
}

function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({error: 'Login to continue'});
    }

    req.userId = req.session.userId;
    next();
}

function startUserSession(req, userId) {
    return new Promise((resolve, reject) => {
        req.session.regenerate((regenerateError) => {
            if (regenerateError) return reject(regenerateError);

            req.session.userId = String(userId);
            req.session.save((saveError) => {
                if (saveError) return reject(saveError);
                resolve();
            });
        });
    });
}

function cleanString(value) {
    return typeof value === 'string' ? value.trim() : '';
}

function csvValue(value) {
    let text = value === null || value === undefined ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
}

app.post('/api/auth/register', async (req, res, next) => {
    const name = cleanString(req.body?.name);
    const lastname = cleanString(req.body?.lastname);
    const username = cleanString(req.body?.username);
    const email = cleanString(req.body?.email).toLowerCase();
    const password = req.body?.password;

    if (!name || name.length > 100 || !lastname || lastname.length > 100 || username.length < 3 || username.length > 50 || !/^[a-zA-Z0-9._-]+$/.test(username) || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({error: 'invalid_data'});
    }
    if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({error: 'password_too_short'});
    }

    const defaultCategories = [['categories.names.income', 'income', '#22c55e'], ['categories.names.additional_income', 'income', '#14b8a6'], ['categories.names.food', 'expense', '#f97316'], ['categories.names.transport', 'expense', '#0ea5e9'], ['categories.names.bills', 'expense', '#8b5cf6'], ['categories.names.home', 'expense', '#64748b'], ['categories.names.health', 'expense', '#ec4899'], ['categories.names.entertainment', 'expense', '#eab308'], ['categories.names.shopping', 'expense', '#84cc16']];

    let connection;
    let transactionStarted = false;
    try {
        const passwordHash = await bcrypt.hash(password, 12);
        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [result] = await connection.execute('INSERT INTO users (name, lastname, username, email, password_hash) VALUES (?, ?, ?, ?, ?)', [name, lastname, username, email, passwordHash]);

        for (const [categoryName, type, color] of defaultCategories) {
            await connection.execute('INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)', [result.insertId, categoryName, type, color]);
        }

        await connection.commit();
        transactionStarted = false;
        await startUserSession(req, result.insertId);
        res.status(201).json({user: {name, lastname, currency: 'PLN'}});
    } catch (error) {
        if (transactionStarted) await connection.rollback();
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({error: 'account_exists'});
        }
        next(error);
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/auth/login', async (req, res, next) => {
    const body = req.body || {};
    const identity = cleanString(body.identity).toLowerCase();
    const password = body.password;

    try {
        const [users] = await pool.execute('SELECT id, name, lastname, username, email, password_hash, currency, disabled FROM users WHERE email = ? OR username = ? LIMIT 1', [identity, identity]);
        const user = users[0];
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({error: 'Incorrect login or password'});
        }
        if (user.disabled) return res.status(403).json({error: 'account_disabled'});

        await pool.execute('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);
        await startUserSession(req, user.id);
        res.json({user: publicUser(user)});
    } catch (error) {
        next(error);
    }
});

app.get('/api/auth/me', requireLogin, async (req, res, next) => {
    try {
        const [users] = await pool.execute('SELECT name, lastname, currency, disabled FROM users WHERE id = ? LIMIT 1', [req.userId]);
        if (!users[0] || users[0].disabled) {
            return req.session.destroy(() => res.status(401).json({error: 'Session expired'}));
        }
        res.json({user: publicUser(users[0])});
    } catch (error) {
        next(error);
    }
});

app.get('/api/account', requireLogin, async (req, res, next) => {
    try {
        const [users] = await pool.execute('SELECT username, name, lastname, email FROM users WHERE id = ? LIMIT 1', [req.userId]);
        if (!users[0]) return res.status(404).json({error: 'User not found.'});
        res.json({account: users[0]});
    } catch (error) {
        next(error);
    }
});

app.put('/api/account', requireLogin, async (req, res, next) => {
    const username = cleanString(req.body?.username);
    const name = cleanString(req.body?.name);
    const lastname = cleanString(req.body?.lastname);
    const email = cleanString(req.body?.email).toLowerCase();
    const currentPassword = req.body?.currentPassword;
    const newPassword = req.body?.newPassword;

    if (username.length < 3 || username.length > 50 || !/^[a-zA-Z0-9._-]+$/.test(username) || !name || name.length > 100 || !lastname || lastname.length > 100 || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({error: ''});
    }

    if (newPassword && (typeof newPassword !== 'string' || newPassword.length < 8)) {
        return res.status(400).json({error: 'Too short password'});
    }

    try {
        let passwordHash;
        if (newPassword) {
            if (typeof currentPassword !== 'string' || !currentPassword) {
                return res.status(400).json({error: 'Enter current password to set new'});
            }

            const [users] = await pool.execute('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [req.userId]);
            if (!users[0]) return res.status(404).json({error: 'User not found'});
            if (!(await bcrypt.compare(currentPassword, users[0].password_hash))) {
                return res.status(400).json({error: 'bad password'});
            }
            passwordHash = await bcrypt.hash(newPassword, 12);
        }

        if (passwordHash) {
            await pool.execute('UPDATE users SET username = ?, name = ?, lastname = ?, email = ?, password_hash = ? WHERE id = ?', [username, name, lastname, email, passwordHash, req.userId]);
        } else {
            await pool.execute('UPDATE users SET username = ?, name = ?, lastname = ?, email = ? WHERE id = ?', [username, name, lastname, email, req.userId]);
        }

        res.json({account: {username, name, lastname, email}});
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({error: 'This username is used'});
        }
        next(error);
    }
});

app.post('/api/auth/logout', (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);
        res.clearCookie('homebudget.sid');
        res.sendStatus(204);
    });
});

app.put('/api/auth/currency', requireLogin, async (req, res, next) => {
    const currency = cleanString(req.body?.currency).toUpperCase();
    const allowedCurrencies = ['PLN', 'RUB', 'EUR', 'USD', 'ZWG', 'CNY', 'CZK', 'GBP', 'CHF'];

    if (!allowedCurrencies.includes(currency)) {
        return res.status(400).json({error: 'unsupported currency'});
    }

    try {
        await pool.execute('UPDATE users SET currency = ? WHERE id = ?', [currency, req.userId]);
        res.json({currency});
    } catch (error) {
        next(error);
    }
});

app.get('/api/export/csv', requireLogin, async (req, res, next) => {
    try {
        const [categories] = await pool.execute('SELECT id, name, type, color FROM categories WHERE user_id = ? ORDER BY id', [req.userId]);
        const [transactions] = await pool.execute(`SELECT t.id,
                                                          t.category_id,
                                                          t.type,
                                                          t.amount,
                                                          DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS transaction_date,
                                                          t.title,
                                                          c.name                                      AS category_name
                                                   FROM transactions t
                                                            LEFT JOIN categories c ON c.id = t.category_id AND c.user_id = t.user_id
                                                   WHERE t.user_id = ?
                                                   ORDER BY t.transaction_date, t.id`, [req.userId]);
        const rows = [['record_type', 'id', 'name', 'type', 'color', 'category_id', 'category_name', 'amount_grosze', 'transaction_date', 'description',]];

        for (const category of categories) {
            rows.push(['category', category.id, category.name, category.type, category.color, '', '', '', '', '']);
        }

        for (const transaction of transactions) {
            rows.push(['transaction', transaction.id, '', transaction.type, '', transaction.category_id, transaction.category_name || '', transaction.amount, transaction.transaction_date, transaction.title,]);
        }

        const csv = '\uFEFF' + rows.map((row) => row.map(csvValue).join(',')).join('\r\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="homebudget-data.csv"');
        res.send(csv);
    } catch (error) {
        next(error);
    }
});

app.delete('/api/deleteAll', requireLogin, async (req, res, next) => {
    return deleteUserData(req, res, next);
});

app.delete('/api/deleteAccount', requireLogin, async (req, res, next) => {
    return deleteUserData(req, res, next, true);
});

async function deleteUserData(req, res, next, disableAccount = false) {
    const connection = await pool.getConnection();
    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        await connection.execute('DELETE FROM transactions WHERE user_id = ?', [req.userId]);
        await connection.execute('DELETE FROM budgets WHERE user_id = ?', [req.userId]);
        await connection.execute('DELETE FROM categories WHERE user_id = ?', [req.userId]);
        if (disableAccount) {
            await connection.execute('UPDATE users SET disabled = TRUE WHERE id = ?', [req.userId]);
        }

        await connection.commit();
        transactionStarted = false;

        if (disableAccount) {
            return req.session.destroy((error) => {
                if (error) return next(error);
                res.clearCookie('homebudget.sid');
                res.sendStatus(204);
            });
        }
        res.sendStatus(204);
    } catch (error) {
        if (transactionStarted) await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
}

app.get('/api/categories', requireLogin, async (req, res, next) => {
    try {
        const [categories] = await pool.execute('SELECT id, name, type, color FROM categories WHERE user_id = ? ORDER BY type, name', [req.userId]);
        res.json({categories});
    } catch (error) {
        next(error);
    }
});

app.post('/api/categories', requireLogin, async (req, res, next) => {
    const name = cleanString(req.body?.name);
    const type = cleanString(req.body?.type);
    const color = cleanString(req.body?.color);

    if (!name || name.length > 100 || !['income', 'expense'].includes(type) || !/^#[0-9a-fA-F]{6}$/.test(color)) {
        return res.status(400).json({error: ''});
    }

    try {
        const [result] = await pool.execute('INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)', [req.userId, name, type, color]);
        res.status(201).json({id: result.insertId, name, type, color,});
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({error: ''});
        }
        next(error);
    }
});

app.put('/api/categories/:id', requireLogin, async (req, res, next) => {
    const name = cleanString(req.body?.name);
    const color = cleanString(req.body?.color);
    if (!/^\d+$/.test(req.params.id) || !name || name.length > 100 || !/^#[0-9a-fA-F]{6}$/.test(color)) {
        return res.status(400).json({error: 'Enter name and color in hex format'});
    }

    try {
        const [result] = await pool.execute('UPDATE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?', [name, color, req.params.id, req.userId]);
        if (result.affectedRows === 0) {
            const [rows] = await pool.execute('SELECT id FROM categories WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
            if (rows.length === 0) return res.status(404).json({error: 'Category not found'});
        }
        res.json({id: Number(req.params.id), name, color});
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({error: 'Category with this name exists'});
        next(error);
    }
});

app.post('/api/transactions', requireLogin, async (req, res, next) => {
    const categoryId = Number(req.body?.categoryId);
    const type = cleanString(req.body?.type);
    const amount = Number(req.body?.amount);
    const transactionDate = cleanString(req.body?.transactionDate);
    const title = cleanString(req.body?.title);
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(transactionDate) ? new Date(`${transactionDate}T00:00:00.000Z`) : null;

    if (!Number.isSafeInteger(categoryId) || categoryId < 1 || !['income', 'expense'].includes(type) || !Number.isSafeInteger(amount) || amount < 1 || amount > 2147483647 || !parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== transactionDate || title.length > 500) {
        return res.status(400).json({error: 'invalid_transaction'});
    }

    try {
        const [categories] = await pool.execute('SELECT id, name, color FROM categories WHERE id = ? AND user_id = ? AND type = ? LIMIT 1', [categoryId, req.userId, type]);
        const category = categories[0];
        if (!category) return res.status(400).json({error: 'invalid_category'});

        const [result] = await pool.execute('INSERT INTO transactions (user_id, category_id, type, amount, transaction_date, title) VALUES (?, ?, ?, ?, ?, ?)', [req.userId, categoryId, type, amount, transactionDate, title || null]);

        res.status(201).json({
            transaction: {
                id: result.insertId,
                category_id: category.id,
                category: category.name,
                category_color: category.color,
                type,
                amount,
                transaction_date: transactionDate,
                title: title || null,
            }
        });
    } catch (error) {
        next(error);
    }
});

app.delete('/api/categories/:id', requireLogin, async (req, res, next) => {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({error: 'Incorrect categoy id'});

    const connection = await pool.getConnection();
    let transactionStarted = false;
    try {
        await connection.beginTransaction();
        transactionStarted = true;

        await connection.execute('DELETE FROM budgets WHERE user_id = ? AND category_id = ?', [req.userId, req.params.id]);
        await connection.execute('UPDATE transactions SET category_id = NULL WHERE user_id = ? AND category_id = ?', [req.userId, req.params.id]);

        const [result] = await connection.execute('DELETE FROM categories WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
        if (result.affectedRows === 0) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(404).json({error: 'Category not found'});
        }

        await connection.commit();
        transactionStarted = false;
        res.sendStatus(204);
    } catch (error) {
        if (transactionStarted) await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
});

app.get('/api/transactions', requireLogin, async (req, res, next) => {
    const month = req.query.month;
    if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({error: 'Month must use YYYY-MM format.'});
    }

    try {
        const [transactions] = await pool.execute(`SELECT t.id,
                                                          t.title,
                                                          t.type,
                                                          t.amount,
                                                          DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS transaction_date,
                                                          c.id                                        AS category_id,
                                                          COALESCE(c.name, 'categories.names.no_category') AS category,
                                                          c.color                                     AS category_color
                                                   FROM transactions t
                                                            LEFT JOIN categories c ON c.id = t.category_id AND c.user_id = t.user_id
                                                   WHERE t.user_id = ?
                                                     AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
                                                   ORDER BY t.transaction_date DESC, t.id DESC`, [req.userId, month]);
        res.json({
            transactions: transactions.map((transaction) => ({
                ...transaction, amount: Number(transaction.amount)
            }))
        });
    } catch (error) {
        next(error);
    }
});

app.get('/api/transactions/months', requireLogin, async (req, res, next) => {
    try {
        const [rows] = await pool.execute(`SELECT DISTINCT DATE_FORMAT(transaction_date, '%Y-%m') AS month
                                           FROM transactions
                                           WHERE user_id = ?
                                           ORDER BY month DESC`, [req.userId]);
        res.json({months: rows.map((row) => row.month)});
    } catch (error) {
        next(error);
    }
});

app.delete('/api/transactions/:id', requireLogin, async (req, res, next) => {
    if (!/^\d+$/.test(req.params.id)) {
        return res.status(400).json({error: 'Incorrect id'});
    }

    try {
        const [result] = await pool.execute('DELETE FROM transactions WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
        if (result.affectedRows === 0) {
            return res.status(404).json({error: 'Transaction not found'});
        }
        res.sendStatus(204);
    } catch (error) {
        next(error);
    }
});

app.get('/api/dashboard', requireLogin, async (req, res, next) => {
    const month = req.query.month;
    if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({error: 'Month must use YYYY-MM format'});
    }

    const [year, monthNumber] = month.split('-').map(Number);
    const monthStart = `${month}-01`;
    const nextMonthStart = new Date(Date.UTC(year, monthNumber, 1)).toISOString().slice(0, 10);
    const previousMonth = new Date(Date.UTC(year, monthNumber - 2, 1)).toISOString().slice(0, 10);
    const sixMonthsStart = new Date(Date.UTC(year, monthNumber - 6, 1)).toISOString().slice(0, 10);

    try {
        const [transactions] = await pool.execute(`SELECT t.id,
                                                          t.title,
                                                          t.type,
                                                          t.amount,
                                                          DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS transaction_date,
                                                          DATE_FORMAT(t.transaction_date, '%Y-%m') AS month,
        c.id AS category_id, COALESCE(c.name, 'categories.names.no_category') AS category, c.color
                                                   FROM transactions t
                                                       LEFT JOIN categories c
                                                   ON c.id = t.category_id AND c.user_id = t.user_id
                                                   WHERE t.user_id = ? AND t.transaction_date >= ? AND t.transaction_date < ?
                                                   ORDER BY t.transaction_date DESC, t.id
                                                                               DESC`, [req.userId, sixMonthsStart, nextMonthStart]);

        const [budgetRows] = await pool.execute(`SELECT b.category_id, c.name, b.limit_amount
                                                 FROM budgets b
                                                          JOIN categories c ON c.id = b.category_id AND c.user_id = b.user_id
                                                 WHERE b.user_id = ?
                                                   AND b.month = ?
                                                 ORDER BY c.name`, [req.userId, monthStart]);

        const totals = {income: 0, expenses: 0, previousIncome: 0, previousExpenses: 0};
        const monthlyTotals = {};
        const categoryTotals = {};

        for (const transaction of transactions) {
            const amount = Number(transaction.amount);
            const isIncome = transaction.type === 'income';
            const totalName = isIncome ? 'income' : 'expenses';

            monthlyTotals[transaction.month] ||= {month: transaction.month, income: 0, expenses: 0};
            monthlyTotals[transaction.month][totalName] += amount;

            if (transaction.month === month) {
                totals[totalName] += amount;
                if (!isIncome && transaction.category_id !== null) {
                    categoryTotals[transaction.category_id] ||= {
                        id: transaction.category_id, name: transaction.category, color: transaction.color, amount: 0,
                    };
                    categoryTotals[transaction.category_id].amount += amount;
                }
            } else if (transaction.month === previousMonth.slice(0, 7)) {
                totals[isIncome ? 'previousIncome' : 'previousExpenses'] += amount;
            }
        }

        res.json({
            month,
            summary: totals,
            monthly: Object.values(monthlyTotals),
            categories: Object.values(categoryTotals).sort((a, b) => b.amount - a.amount),
            recent: transactions.filter(row => row.month === month).slice(0, 5),
            budgets: budgetRows.map(row => ({
                ...row, limit_amount: Number(row.limit_amount), spent: categoryTotals[row.category_id]?.amount || 0,
            })),
        });
    } catch (error) {
        next(error);
    }
});

app.use((error, req, res, next) => {
    console.error(error);
    if (res.headersSent) return next(error);
    const message = process.env.NODE_ENV === 'production' ? 'Server error' : error.message;
    res.status(500).json({error: message || 'Server error'});
});

async function start() {
    await pool.query('SELECT 1');
    const host = process.env.HOST || '127.0.0.1';
    app.listen(port, host, () => console.log('HomeBudget Backend API is running at: http://' + host + ':' + port));
}

start().catch((error) => {
    console.error('MySql error:', error.message);
    process.exit(1);
});

function checkEnv() {
    for (const variable of ['DB_HOST', 'DB_USER', 'DB_NAME']) {
        if (!process.env[variable]) throw new Error(`Set ${variable} in backend/.env.`);
    }

    if (!sessionSecret || sessionSecret === 'replace_with_a_long_random_secret') {
        throw new Error('Set a private SESSION_SECRET in backend/.env before starting the server.');
    }
}
