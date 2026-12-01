import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdDownload } from 'react-icons/md';

export default function Data() {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function downloadCsv() {
        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/export/csv', { credentials: 'include' });
            if (!response.ok) {
                const result = await response.json().catch(() => ({}));
                throw new Error(result.error || t('yourData.exportError'));
            }

            const file = await response.blob();
            const url = URL.createObjectURL(file);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'homebudget-data.csv';
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (requestError) {
            setError(requestError.message || t('yourData.exportError'));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="dashboard-panel your-data-page">
            <section className="your-data-card card flex center-x center-y column">
                <h1>{t('yourData.title')}</h1>
                <p className="text-center">{t('yourData.description')}</p>
                <button type="button" className="your-data-export" onClick={downloadCsv} disabled={loading}><MdDownload aria-hidden="true" />{loading ? t('yourData.exporting') : t('yourData.export')}</button>
                {error && <p className="your-data-error" role="alert">{error}</p>}
            </section>
        </div>
    );
}
