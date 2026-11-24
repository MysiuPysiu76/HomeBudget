
import LoginForm from "../LoginForm";
import { Link } from "react-router-dom";
import { useState } from "react";
import {useTranslation} from "react-i18next";

export default function LoginPage() {
    const [error, setError] = useState("");
    const { t } = useTranslation();

    return (
        <section className="auth flex center-x center-y flex-col w-100">
            <section className="auth-card">
                <h1>{t("auth.login")}</h1>
                <LoginForm onError={setError}/>
                {error && <p className="auth-error" role="alert" aria-live="polite">{error}</p>}
                <p className="auth-switch">{t("auth.form.no-have-account")}<Link to="/register">{t("auth.form.create-account")}</Link></p>
            </section>
        </section>
    );
}
