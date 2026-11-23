
import { useContext, useState } from 'react';
import { AuthContext } from '../../AuthContext';

export default function Settings() {
    const { user, setUser } = useContext(AuthContext);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleCurrencyChange(event) {
        const currency = event.target.value;
        setSaving(true);
        setError('');

        try {
            const response = await fetch('/api/auth/currency', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ currency }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Nie udało się zapisać waluty');

            setUser((currentUser) => ({ ...currentUser, currency: result.currency }));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="dashboard-panel-settings flex center-x center-y">
            <div className="card flex center-x center-y content">
                <div className="option space-beetwen-x flex w-100">
                    <label htmlFor="currency">Waluta</label>
                    <select id="currency" name="currency" value={user?.currency?.toUpperCase() || 'PLN'} onChange={handleCurrencyChange} disabled={saving}>
                        <option value="PLN">PLN</option>
                        <option value="RUB">RUB</option>
                        <option value="EUR">EUR</option>
                        <option value="USD">USD</option>
                        <option value="ZWG">ZWG</option>
                        <option value="CNY">CNY</option>
                        <option value="CZK">CZK</option>
                        <option value="GBP">GBP</option>
                        <option value="CHF">CHF</option>
                    </select>
                </div>
                <p className="currency-note">Zmiana waluty zmienia format wyświetlania, ale nie przelicza zapisanych kwot.</p>
                {error && <p className="currency-error" role="alert">{error}</p>}
            </div>
        </div>
    );
}
