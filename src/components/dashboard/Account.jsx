import {useContext, useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {AuthContext} from '../../AuthContext';
import InputBox from '../InputBox';
import DangerButton from "../DangerButton.jsx";

const emptyAccount = {username: '', name: '', lastname: '', email: ''};

export default function Account() {
    const navigate = useNavigate();
    const {setUser} = useContext(AuthContext);
    const {t} = useTranslation();
    const [account, setAccount] = useState(emptyAccount);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        let active = true;

        fetch('/api/account', {credentials: 'include'})
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || t('account.loadError'));
                return result.account;
            }).then((data) => {
            if (active) setAccount(data);
        }).catch((requestError) => {
            if (active) setError(requestError.message);
        }).finally(() => {
            if (active) setLoading(false);
        });

        return () => {active = false;};
    }, [t]);

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const response = await fetch('/api/account', {
                method: 'PUT',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({...account, currentPassword, newPassword}),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || t('account.saveError'));

            setAccount(result.account);
            setUser((user) => ({...user, ...result.account}));
            setCurrentPassword('');
            setNewPassword('');
            setSuccess(t('account.saved'));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    async function deleteAccount() {
        if (!window.confirm(t('account.delete-title'))) return;

        setError('');
        setSuccess('');
        try {
            const response = await fetch('/api/deleteAccount', {method: 'DELETE', credentials: 'include'});
            if (!response.ok) throw new Error(t('account.deleteError'));

            setSuccess(t('account.deleteSuccess'));
            setUser(null);
            navigate('/', {replace: true});
        } catch {
            setError(t('account.deleteError'));
        }
    }

    if (loading) return <p className="dashboard-message">{t('account.loading')}</p>;

    return (
        <div className="dashboard-panel account-page center-y">
            <section className="account-card card">
                <h1 className="text-center">{t('account.title')}</h1>
                <form className="account-form" onSubmit={handleSubmit}>
                    <InputBox
                        name={t('auth.form.username')}
                        id="account-username"
                        value={account.username}
                        onChange={(event) => setAccount({...account, username: event.target.value})}
                        minLength={3}
                        maxLength={50}
                        autoComplete="username"
                        required/>
                    <InputBox
                        name={t('auth.form.firstname')}
                        id="account-name"
                        value={account.name}
                        onChange={(event) => setAccount({...account, name: event.target.value})}
                        maxLength={100}
                        autoComplete="given-name"
                        required/>
                    <InputBox
                        name={t('auth.form.surname')}
                        id="account-lastname"
                        value={account.lastname}
                        onChange={(event) => setAccount({...account, lastname: event.target.value})}
                        maxLength={100}
                        autoComplete="family-name"
                        required/>
                    <InputBox
                        name={t('auth.form.mail')}
                        id="account-email"
                        type="email"
                        value={account.email}
                        onChange={(event) => setAccount({...account, email: event.target.value})}
                        maxLength={255}
                        autoComplete="email"
                        required/>
                    <p className="account-password-note">{t('account.passwordNote')}</p>
                    <InputBox
                        name={t('auth.form.current-password')}
                        id="account-current-password"
                        type="password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        autoComplete="current-password"/>
                    <InputBox
                        name={t('auth.form.new-password')}
                        id="account-new-password"
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        minLength={8}
                        autoComplete="new-password"/>

                    {error && <p className="account-error" role="alert">{error}</p>}
                    {success && <p className="account-success" role="status">{success}</p>}
                    <button className="account-save w-100" type="submit" disabled={saving}>{saving ? t('account.saving') : t('account.save')}</button>
                    <DangerButton text={t("account.delete")} onClick={deleteAccount} />
                </form>
            </section>
        </div>
    );
}
