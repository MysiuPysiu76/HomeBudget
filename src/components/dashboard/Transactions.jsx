import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../AuthContext';
import ErrorPage from '../pages/ErrorPage';
import { MdDeleteOutline } from 'react-icons/md';

function currentMonth() {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
}

export default function Transactions() {
    const { user, loading: authLoading } = useContext(AuthContext);
    const { t, i18n } = useTranslation();
    const [month, setMonth] = useState(currentMonth);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const language = (i18n.resolvedLanguage || i18n.language).replace('_', '-');

    useEffect(() => {
        if (authLoading || !user) return;

        const controller = new AbortController();
        let active = true;
        setLoading(true);
        setError('');

        fetch(`/api/transactions?month=${month}`, {
            credentials: 'include',
            signal: controller.signal,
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
    }, [month, user, authLoading, t]);

    async function removeTransaction(transaction) {
        const title = transaction.title || t('transactions.noDescription');
        if (!window.confirm(t('transactions.confirmDelete', { title }))) return;

        setDeletingId(transaction.id);
        setError('');
        try {
            const response = await fetch(`/api/transactions/${transaction.id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            const result = response.status === 204 ? {} : await response.json();
            if (!response.ok) throw new Error(result.error || t('transactions.deleteError'));
            setTransactions((current) => current.filter((item) => item.id !== transaction.id));
        } catch (requestError) {
            setError(requestError.message || t('transactions.deleteError'));
        } finally {
            setDeletingId(null);
        }
    }

    if (authLoading) return <p className="dashboard-message">{t('transactions.loading')}</p>;
    if (!user) return <ErrorPage title="Błąd 403" message={t('transactions.loginRequired')} />;

    const money = new Intl.NumberFormat(language, {
        style: 'currency',
        currency: user.currency?.toUpperCase() || 'PLN',
    });
    const dateFormat = new Intl.DateTimeFormat(language, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

    return (
        <div className="dashboard-panel transactions-page">
            <header className="categories-heading">
                <h1>{t('transactions.title')}</h1>
                <label className="transactions-month">
                    <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
                </label>
            </header>

            {error && <p className="dashboard-error">{error}</p>}

            <div className="list card transactions-list">
                {loading ? (
                    <p className="dashboard-message">{t('transactions.loading')}</p>
                ) : error ? null : transactions.length === 0 ? (
                    <p className="transactions-empty">{t('transactions.empty')}</p>
                ) : (
                    transactions.map((transaction, index) => {
                        const income = transaction.type === 'income';
                        return (
                            <div key={transaction.id}>
                                <article className="transaction-entry">
                                    <div className="transaction-main">
                                        <span className="transaction-color" style={{ backgroundColor: transaction.category_color || '#a5a59d' }}/>
                                        <div className="transaction-description">
                                            <h2>{transaction.title || t('transactions.noDescription')}</h2>
                                            <p>{t(transaction.category)}</p>
                                        </div>
                                    </div>
                                    <div className="transaction-details">
                                        <time dateTime={transaction.transaction_date}>{dateFormat.format(new Date(`${transaction.transaction_date}T12:00:00`))}</time>
                                        <strong className={income ? 'income' : 'expense'}>{income ? '+' : '−'}{money.format(transaction.amount / 100)}</strong>
                                    </div>
                                    <button
                                        type="button"
                                        className="transaction-remove"
                                        onClick={() => removeTransaction(transaction)}
                                        disabled={deletingId === transaction.id}
                                        aria-label={t('transactions.remove')}
                                        title={t('transactions.remove')}>
                                        <MdDeleteOutline aria-hidden="true" />
                                    </button>
                                </article>
                                {index < transactions.length - 1 && <hr className="category-divider" />}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
