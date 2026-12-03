import {useContext, useEffect, useState} from 'react';
import {AuthContext} from '../../AuthContext';
import {useTranslation} from 'react-i18next';
import MonthChooser from './MonthChooser';

function currentMonth() {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
}

export default function Panel() {
    const {user} = useContext(AuthContext);
    const {t, i18n} = useTranslation();
    const [months, setMonths] = useState([]);
    const [monthsLoading, setMonthsLoading] = useState(true);
    const [month, setMonth] = useState('');
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    const money = new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: user?.currency?.toUpperCase() || 'PLN'
    });

    const language = (i18n.resolvedLanguage || i18n.language).replace('_', '-');
    const today = new Intl.DateTimeFormat(language, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(new Date());

    function formatMoney(m) {
        return money.format(m / 100);
    }

    function getMonthName(month) {
        return new Intl.DateTimeFormat(language, {
            month: 'long',
            year: 'numeric'
        }).format(new Date(`${month}-01T12:00:00`));
    }

    function getPercentChange(current, previous) {
        if (!previous) return null;
        return ((current - previous) / previous) * 100;
    }

    useEffect(() => {
        if (!user) return;

        fetch('/api/transactions/months', {credentials: 'include'})
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || t('transactions.loadError'));
                if (!Array.isArray(result.months)) throw new Error(t('transactions.loadError'));
                return result.months;
            })
            .then((availableMonths) => {
                setMonths(availableMonths);
                const preferredMonth = currentMonth();
                setMonth(availableMonths.includes(preferredMonth) ? preferredMonth : (availableMonths[0] || ''));
                if (availableMonths.length === 0) setData(null);
            })
            .catch((requestError) => setError(requestError.message))
            .finally(() => setMonthsLoading(false));
    }, [user, t]);

    useEffect(() => {
        if (!user || !month) {
            if (!month) setData(null);
            return;
        }

        const controller = new AbortController();
        let active = true;
        setData(null);
        setError('');

        fetch(`/api/dashboard?month=${month}`, {
            credentials: 'include',
            signal: controller.signal,
        })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || 'Unable to fetch data');
                return result;
            })
            .then((result) => {
                if (!active) return;
                setData(result);
                setError('');
            })
            .catch((requestError) => {
                if (active && requestError.name !== 'AbortError') setError(requestError.message);
            });

        return () => {
            active = false;
            controller.abort();
        };
    }, [month, user]);

    const incomeChange = data && getPercentChange(data.summary.income, data.summary.previousIncome);
    const expenseChange = data && getPercentChange(data.summary.expenses, data.summary.previousExpenses);

    return (
        <div className="dashboard-panel">
            <div className="dashboard-heading flex space-beetwen-x center-y">
                <div className='card'>
                    <p className="dashboard-eyebrow">Podsumowanie miesiaca</p>
                    <h1>{month ? getMonthName(month) : t('transactions.noMonths')}</h1>
                </div>
                <MonthChooser months={months} value={month} onChange={setMonth} disabled={monthsLoading} inline />
                <div className="card dashboard-today-card">
                    <h5 className='today'>{today}</h5>
                </div>
            </div>

            {!monthsLoading && months.length === 0 && !error && (
                <p className="dashboard-message">{t('transactions.noMonths')}</p>
            )}

            {error && <p className="dashboard-error">{error}</p>}

            {data && (
                <>
                    <div className="summary-cards grid">
                        <article className="summary-card flex column card">
                            <p>Przychody</p>
                            <strong>{formatMoney(data.summary.income)}</strong>
                            <small>{incomeChange === null ? 'Brak danych z poprzedniego miesiąca' : `${incomeChange >= 0 ? '+' : ''}${incomeChange.toFixed(1)}% względem poprzedniego miesiąca`}</small>
                        </article>
                        <article className="summary-card flex column card">
                            <p>Wydatki</p>
                            <strong>{formatMoney(data.summary.expenses)}</strong>
                            <small>{expenseChange === null ? 'Brak danych z poprzedniego miesiąca' : `${expenseChange >= 0 ? '+' : ''}${expenseChange.toFixed(1)}% względem poprzedniego miesiąca`}</small>
                        </article>
                        <article className="summary-card flex column card">
                            <p>Saldo</p>
                            <strong>{formatMoney(data.summary.income - data.summary.expenses)}</strong>
                            <small>Pozostało po odjęciu wydatków</small>
                        </article>
                    </div>
                </>
            )}
        </div>
    );
}
