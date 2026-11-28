
import { Link } from "react-router-dom";
import Button from "../Button";
import InputBox from "../InputBox";
import {useTranslation} from "react-i18next";
import ErrorPage from "./ErrorPage.jsx";
import {AuthContext} from "../../AuthContext.js";
import {useContext} from "react";

export default function RegisterPage() {
    const { t } = useTranslation();
    const {user} = useContext(AuthContext);
    if (user) return <ErrorPage/>;

    return (
        <section className="auth flex center-x center-y flex-col w-100">
            <section className="auth-card">
                <h1>{t("auth.form.create-account")}</h1>
                <form className="flex flex-col">
                    <InputBox name={t("auth.form.mail")} id="email" type="email" />
                    <InputBox name={t("auth.form.password")} id="password" type="password" />
                    <InputBox name={t("auth.form.confirm-password")} id="confirmPassword" type="password" />
                    <Button text={t("auth.register")} type="submit" />
                </form>
                <p className="auth-error" role="alert" aria-live="polite"></p>
                <p className="auth-switch">{t("auth.form.have-account")}<Link to="/login">{t("auth.login")}</Link></p>
            </section>
        </section>
    );
}
