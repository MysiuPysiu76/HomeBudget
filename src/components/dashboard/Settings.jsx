
import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../AuthContext';
import DangerButton from "../DangerButton.jsx";

export default function Settings() {
    const { user, setUser, logout } = useContext(AuthContext);
    const { t, i18n } = useTranslation();
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const language = (i18n.resolvedLanguage || i18n.language).replace('_', '-');

    function handleLanguageChange(event) {
        const language = event.target.value;
        localStorage.setItem('language', language);
        i18n.changeLanguage(language);
    }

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
                    <label htmlFor="language">{t("settings.language")}</label>
                    <select id="language" name="language" value={language} onChange={handleLanguageChange}>
                        <option value="pl-PL">Polski</option>
                        <option value="en-US">English</option>
                    </select>
                </div>
                <hr className="settings-divider w-100" />
                <div className="option space-beetwen-x flex w-100">
                    <label htmlFor="currency">{t("settings.currency")}</label>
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
                <p className="currency-note">{t("settings.currency.desc")}</p>
                {error && <p className="currency-error" role="alert">{error}</p>}
                <hr className="settings-divider w-100" />
                <DangerButton text={t("auth.logout")} onClick={logout}/>
            </div>
        </div>
    );
}
