import { useTranslation } from 'react-i18next';

export default function MonthChooser({ months, value, onChange, disabled = false, inline = false }) {
    const { t, i18n } = useTranslation();
    const language = (i18n.resolvedLanguage || i18n.language).replace('_', '-');
    const monthFormat = new Intl.DateTimeFormat(language, {
        month: 'long',
        year: 'numeric',
    });

    return (
        <div className={`card month-chooser-wrap${inline ? ' month-chooser-inline' : ''}`}>
            <label className="month-chooser-label" htmlFor="dashboard-month">
                {t('transactions.month')}
            </label>
            <select
                id="dashboard-month"
                className="month-chooser"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                disabled={disabled || months.length === 0}>
                {months.length === 0 ? (
                    <option value="">{t('transactions.noMonths')}</option>
                ) : (
                    months.map((month) => (
                        <option key={month} value={month}>
                            {monthFormat.format(new Date(`${month}-01T12:00:00`))}
                        </option>
                    ))
                )}
            </select>
        </div>
    );
}
