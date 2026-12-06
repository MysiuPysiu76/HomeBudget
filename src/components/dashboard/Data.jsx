import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {MdDeleteOutline, MdDownload} from 'react-icons/md';
import DangerButton from "../DangerButton.jsx";
import '../../css/dashboard/data.css';

export default function Data() {
    const {t} = useTranslation();
    const [loading, setLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleted, setDeleted] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    async function downloadCsv() {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await fetch('/api/export/csv', {credentials: 'include'});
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

    async function deleteData() {
        if (!window.confirm(t('yourData.delete-title'))) return;

        setDeleting(true);
        setError('');
        setSuccess('');
        try {
            const response = await fetch('/api/deleteAll', {method: 'DELETE', credentials: 'include'});
            if (!response.ok) throw new Error(t('yourData.deleteError'));

            setDeleted(true);
            setSuccess(t('yourData.deleteSuccess'));
        } catch {
            setError(t('yourData.deleteError'));
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className="dashboard-panel flex center-x center-y">
            <section className="your-data-card box flex center-x center-y column">
                <h1 className="data-title">{t('yourData.title')}</h1>
                <p className="text-center">{t('yourData.description')}</p>
                <button type="button" className="btn-normal w-100" onClick={downloadCsv} disabled={loading || deleting}><MdDownload aria-hidden="true"/>{loading ? t('yourData.exporting') : t('yourData.export')}</button>
                {error && <p className="error" role="alert">{error}</p>}
                {success && <p className="your-data-success" role="status">{success}</p>}
                <DangerButton
                    text={deleting ? t('yourData.deleting') : deleted ? t('yourData.deleteDone') : t('yourData.delete')}
                    icon={MdDeleteOutline}
                    onClick={deleteData}
                    disabled={deleting || loading || deleted}/>
            </section>
        </div>);
}
