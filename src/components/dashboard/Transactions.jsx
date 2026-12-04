import {useContext, useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {AuthContext} from '../../AuthContext';
import ErrorPage from '../pages/ErrorPage';
import {MdDeleteOutline} from 'react-icons/md';
import MonthChooser from './MonthChooser';
import TransactionForm from '../forms/TransactionForm.jsx';

export default function Transactions() {
    const {user, loading: authLoading} = useContext(AuthContext);
    const {t, i18n} = useTranslation();
    const [months, setMonths] = useState([]);
    const [monthsLoading, setMonthsLoading] = useState(true);
    const [month, setMonth] = useState('');
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const language = (i18n.resolvedLanguage || i18n.language).replace('_', '-');

    useEffect(() => {
        if (authLoading || !user) return;

        fetch('/api/transactions/months', {credentials: 'include'})
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || t('transactions.loadError'));
                if (!Array.isArray(result.months)) throw new Error(t('transactions.loadError'));
                return result.months;
            })
            .then((availableMonths) => {
                setMonths(availableMonths);
                const today = new Date();
                const preferredMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
                setMonth(availableMonths.includes(preferredMonth) ? preferredMonth : (availableMonths[0] || ''));
            })
            .catch((requestError) => setError(requestError.message))
            .finally(() => setMonthsLoading(false));
    }, [user, authLoading, t]);

    useEffect(() => {
        if (authLoading || !user || monthsLoading) return;
        if (!month) {
            setTransactions([]);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        let active = true;
        setLoading(true);
        setError('');

        fetch(`/api/transactions?month=${month}`, {
            credentials: 'include', signal: controller.signal,
        })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || t('transactions.loadError'));
                if (!Array.isArray(result.transactions)) throw new Error(t('transactions.loadError'));
                return result.transactions;
            })
            .then((rows) => {
                if (active) setTransactions(rows);
            })
            .catch((requestError) => {
                if (active && requestError.name !== 'AbortError') setError(requestError.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
            controller.abort();
        };
    }, [month, user, authLoading, monthsLoading, t]);

    async function removeTransaction(transaction) {
        const title = transaction.title || t('transactions.noDescription');
        if (!window.confirm(t('transactions.confirmDelete', {title}))) return;

        setDeletingId(transaction.id);
        setError('');
        try {
            const response = await fetch(`/api/transactions/${transaction.id}`, {
                method: 'DELETE', credentials: 'include',
            });
            const result = response.status === 204 ? {} : await response.json();
            if (!response.ok) throw new Error(result.error || t('transactions.deleteError'));
            const remaining = transactions.filter((item) => item.id !== transaction.id);
            setTransactions(remaining);
            if (remaining.length === 0) {
                const nextMonths = months.filter((availableMonth) => availableMonth !== month);
                setMonths(nextMonths);
                setMonth(nextMonths[0] || '');
            }
        } catch (requestError) {
            setError(requestError.message || t('transactions.deleteError'));
        } finally {
            setDeletingId(null);
        }
    }

    function saveTransaction(transaction) {
        const transactionMonth = transaction.transaction_date.slice(0, 7);
        setMonths((current) => [...new Set([...current, transactionMonth])].sort((a, b) => b.localeCompare(a)));
        setError('');

        if (transactionMonth === month) {
            setTransactions((current) => [...current, transaction].sort((a, b) => b.transaction_date.localeCompare(a.transaction_date) || Number(b.id) - Number(a.id)));
        } else {
            setMonth(transactionMonth);
        }
    }

    if (authLoading) return <p className="dashboard-message">{t('transactions.loading')}</p>;
    if (!user) return <ErrorPage title="Błąd 403" message={t('transactions.loginRequired')}/>;

    const money = new Intl.NumberFormat(language, {
        style: 'currency', currency: user.currency?.toUpperCase() || 'PLN',
    });
    const dateFormat = new Intl.DateTimeFormat(language, {
        day: 'numeric', month: 'short', year: 'numeric',
    });

    return (<div className="dashboard-panel transactions-page">
        <header className="categories-heading">
            <h1>{t('transactions.title')}</h1>
            <MonthChooser months={months} value={month} onChange={setMonth} disabled={monthsLoading} inline/>
            <button type="button" className="btn link link-button add-btn no-select transaction-create"
                    onClick={() => setFormOpen(true)}>
                {t('transactions.create')}
            </button>
        </header>

        {error && <p className="dashboard-error">{error}</p>}

        <div className="list card transactions-list">
            {loading ? (
                <p className="dashboard-message">{t('transactions.loading')}</p>) : error ? null : transactions.length === 0 ? (
                <p className="transactions-empty">{t('transactions.empty')}</p>) : (transactions.map((transaction, index) => {
                const income = transaction.type === 'income';
                return (<div key={transaction.id}>
                    <article className="transaction-entry">
                        <div className="transaction-main">
                                        <span className="transaction-color"
                                              style={{backgroundColor: transaction.category_color || '#a5a59d'}}/>
                            <div className="transaction-description">
                                <h2>{transaction.title || t('transactions.noDescription')}</h2>
                                <p>{t(transaction.category)}</p>
                            </div>
                        </div>
                        <div className="transaction-details">
                            <time
                                dateTime={transaction.transaction_date}>{dateFormat.format(new Date(`${transaction.transaction_date}T12:00:00`))}</time>
                            <strong
                                className={income ? 'income' : 'expense'}>{income ? '+' : '−'}{money.format(transaction.amount / 100)}</strong>
                        </div>
                        <button
                            type="button"
                            className="transaction-remove"
                            onClick={() => removeTransaction(transaction)}
                            disabled={deletingId === transaction.id}
                            aria-label={t('transactions.remove')}
                            title={t('transactions.remove')}>
                            <MdDeleteOutline aria-hidden="true"/>
                        </button>
                    </article>
                    {index < transactions.length - 1 && <hr className="category-divider"/>}
                </div>);
            }))}
        </div>
        {formOpen && <TransactionForm onClose={() => setFormOpen(false)} onSave={saveTransaction}/>}
    </div>);
}
