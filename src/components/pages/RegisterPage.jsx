import {useContext, useState} from 'react';
import {Link} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {AuthContext} from '../../AuthContext.js';
import RegisterForm from '../forms/RegisterForm.jsx';
import ErrorPage from './ErrorPage.jsx';

export default function RegisterPage() {
    const {t} = useTranslation();
    const {user} = useContext(AuthContext);
    const [error, setError] = useState('');

    if (user) return <ErrorPage/>;

    return (<section className="auth flex center-x center-y flex-col w-100">
        <section className="auth-card">
            <h1>{t('auth.form.create-account')}</h1>
            <RegisterForm onError={setError}/>
            {error && <p className="auth-error" role="alert" aria-live="polite">{error}</p>}
            <p className="auth-switch">{t('auth.form.have-account')}<Link to="/login">{t('auth.login')}</Link></p>
        </section>
    </section>);
}
