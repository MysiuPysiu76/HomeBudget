
import '../css/nav.css'
import { MdSavings } from "react-icons/md";
import LinkButton from "./LinkButton.jsx";
import { useContext } from 'react';
import { AuthContext } from '../AuthContext.js';
import { useTranslation } from 'react-i18next';

export default function Nav() {
    const { user, loading, logout } = useContext(AuthContext);
    const { t } = useTranslation();

    return (
        <>
            <nav>
                <div className="right">
                    <MdSavings color="#f4f2f3" size={30}/>
                    <span>
                        <a href="/" className='flex'>
                            <p className="home">Home</p>
                            <p className="budget">Budget</p>
                        </a>
                    </span>
                </div>
                <div className="left">
                    {loading ? null : user ? (<>
                            <LinkButton link="/dashboard" text={t("nav.dashboard")}/>
                            <button className="link link-button logout-btn no-select" onClick={logout}>{t("auth.logout")}</button>
                        </>
                    ) : (
                        <>
                            <LinkButton link="/login" text={t("auth.login")}/>
                            <LinkButton link="/register" text={t("auth.register")} className="logout-btn"/>
                        </>
                    )}
                </div>
            </nav>
        </>
    );
}
