import {useContext, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {AuthContext} from '../../AuthContext.js';
import Button from '../Button.jsx';
import InputBox from '../InputBox.jsx';

export default function RegisterForm({onError}) {
    const {t} = useTranslation();
    const {setUser} = useContext(AuthContext);
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '', lastname: '', username: '', email: '', password: '', confirmPassword: '',
    });

    function updateField(event) {
        setForm({...form, [event.target.name]: event.target.value});
    }

    async function handleSubmit(event) {
        event.preventDefault();
        onError('');

        if (form.password !== form.confirmPassword) {
            onError(t('auth.error.password-mismatch'));
            return;
        }

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                credentials: 'include',
                body: JSON.stringify(form),
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                const errorKey = {
                    account_exists: 'auth.error.account-exists',
                    invalid_data: 'auth.error.invalid-data',
                    password_too_short: 'auth.error.password-short',
                }[data.error];
                throw new Error(errorKey ? t(errorKey) : t('auth.error.server'));
            }

            setUser(data.user);
            navigate('/dashboard');
        } catch (error) {
            onError(error instanceof TypeError ? t('auth.error.server') : error.message);
        } finally {
        }
    }

    return (<form className="flex flex-col" onSubmit={handleSubmit}>
        <InputBox name={t('auth.form.firstname')} id="name" value={form.name} onChange={updateField} required
                  maxLength={100} autoComplete="given-name"/>
        <InputBox name={t('auth.form.surname')} id="lastname" value={form.lastname} onChange={updateField} required
                  maxLength={100} autoComplete="family-name"/>
        <InputBox name={t('auth.form.username')} id="username" value={form.username} onChange={updateField} required
                  minLength={3} maxLength={50} autoComplete="username"/>
        <InputBox name={t('auth.form.mail')} id="email" type="email" value={form.email} onChange={updateField}
                  required maxLength={255} autoComplete="email"/>
        <InputBox name={t('auth.form.password')} id="password" type="password" value={form.password}
                  onChange={updateField} required minLength={8} autoComplete="new-password"/>
        <InputBox name={t('auth.form.confirm-password')} id="confirmPassword" type="password"
                  value={form.confirmPassword} onChange={updateField} required minLength={8}
                  autoComplete="new-password"/>
        <Button text={t('auth.register')}  type="submit"/>
    </form>);
}
