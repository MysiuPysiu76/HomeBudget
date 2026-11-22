
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../AuthContext';
import Sidebar from '../dashboard/Sidebar';
import ErrorPage from './ErrorPage';
import '../../css/dashboard.css';

const money = new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
});

const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
}).format(new Date());

function formatMoney(grosze) {
    return money.format(grosze / 100);
}

function getMonthName(month) {
    return new Intl.DateTimeFormat('pl-PL', {
        month: 'long',
        year: 'numeric',
    }).format(new Date(`${month}-01T12:00:00`));
}

function getPercentChange(current, previous) {
    if (!previous) return null;
    return ((current - previous) / previous) * 100;
}

export default function Dashboard() {
    const { user, loading } = useContext(AuthContext);
    const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!user) return;

        fetch(`/api/dashboard?month=${month}`, { credentials: 'include' })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || 'Nie udalo sie pobrac danych');
                return result;
            }).then((result) => {
                setData(result);
                setError('');
            }).catch((requestError) => setError(requestError.message));
    }, [month, user]);

    if (loading) return <p className="dashboard-message">Sprawdzanie logowania...</p>;
    if (!user) return <ErrorPage title="Blad 403" message="Zaloguj się, aby otworzyć dashboard." />;
    
    const incomeChange = data && getPercentChange(data.summary.income, data.summary.previousIncome);
    const expenseChange = data && getPercentChange(data.summary.expenses, data.summary.previousExpenses);

    return (
        <section className="dashboard w-100 flex">
            <Sidebar />
            <div className="dashboard-panel">
                <div className="dashboard-heading flex space-beetwen-x center-y">
                    <div className='card'>
                        <p className="dashboard-eyebrow">Podsumowanie miesiaca</p>
                        <h1>{getMonthName(month)}</h1>
                    </div>
                    <div className='card'>
                        <h5 className='today'>{today}</h5>
                    </div>
                </div>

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
        </section>
    );
}
