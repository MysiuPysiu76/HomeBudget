import {useContext, useState} from 'react';
import {MdDashboard, MdReceiptLong, MdCategory, MdSavings, MdSettings, MdPerson, MdManageAccounts, MdMenu, MdClose} from 'react-icons/md';
import {AuthContext} from '../../AuthContext';
import '../../css/sidebar.css';
import {useTranslation} from "react-i18next";

export default function Sidebar({selected}) {
    const {user} = useContext(AuthContext);
    const {t} = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);
    const linkClass = (name) => `flex no-select ${selected === name ? 'selected' : ''}`;

    return (
        <aside className="sidebar flex flex-col">
            <button
                type="button"
                className="sidebar-toggle"
                aria-expanded={menuOpen}
                aria-controls="dashboard-sidebar-menu"
                onClick={() => setMenuOpen((open) => !open)}>
                {menuOpen ? <MdClose aria-hidden="true"/> : <MdMenu aria-hidden="true"/>}
                <span>{t("sidebar.menu")}</span>
            </button>
            <div id="dashboard-sidebar-menu" className={`sidebar-menu flex flex-col w-100 ${menuOpen ? 'open' : ''}`}>
                <h3 className='no-select'>{t("sidebar.menu")}</h3>
                <a href="/dashboard" className={linkClass('panel')} onClick={() => setMenuOpen(false)}><MdDashboard aria-hidden="true"/>{t("sidebar.desktop")}</a>
                <a href="/dashboard/transactions" className={linkClass('transactions')} onClick={() => setMenuOpen(false)}><MdReceiptLong aria-hidden="true"/>{t("sidebar.transactions")}</a>
                <a href="/dashboard/categories" className={linkClass('categories')} onClick={() => setMenuOpen(false)}><MdCategory aria-hidden="true"/>{t("sidebar.categories")}</a>
                <a href="/dashboard/limits" className={linkClass('budgets')} onClick={() => setMenuOpen(false)}><MdSavings aria-hidden="true"/>{t("sidebar.limits")}</a>
                <a href="/dashboard/account" className={linkClass('account')} onClick={() => setMenuOpen(false)}><MdManageAccounts aria-hidden="true"/>{t("sidebar.account")}</a>
                <a href="/dashboard/settings" className={linkClass('settings')} onClick={() => setMenuOpen(false)}><MdSettings aria-hidden="true"/>{t("sidebar.settings")}</a>
                <a href="/dashboard/data" className={linkClass('data')} onClick={() => setMenuOpen(false)}><MdPerson aria-hidden="true"/>{t("sidebar.your-data")}</a>
            </div>
            <div className="profile flex">
                <img src="https://i.pravatar.cc/80?img=12" alt={t("sidebar.img")}/>
                <p className='no-select'>{user && `${user.name} ${user.lastname}`}</p>
            </div>
        </aside>
    );
}
