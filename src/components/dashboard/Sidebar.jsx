
import { useContext } from 'react';
import { MdDashboard, MdReceiptLong, MdCategory, MdSavings, MdSettings, MdPerson, MdManageAccounts } from 'react-icons/md';
import { AuthContext } from '../../AuthContext';
import '../../css/sidebar.css';
import {useTranslation} from "react-i18next";

export default function Sidebar({selected}) {
    const { user } = useContext(AuthContext);
    const { t } = useTranslation();
    const linkClass = (name) => `flex no-select ${selected === name ? 'selected' : ''}`;

    return (
        <aside className="sidebar flex flex-col">
            <div className="flex flex-col w-100">
                <h3 className='no-select'>{t("sidebar.menu")}</h3>
                <a href="/dashboard" className={linkClass('panel')}><MdDashboard aria-hidden="true" />{t("sidebar.desktop")}</a>
                <a href="" className={linkClass('transactions')}><MdReceiptLong aria-hidden="true" />{t("sidebar.transactions")}</a>
                <a href="/dashboard/categories" className={linkClass('categories')}><MdCategory aria-hidden="true" />{t("sidebar.categories")}</a>
                <a href="" className={linkClass('budgets')}><MdSavings aria-hidden="true" />{t("sidebar.limits")}</a>
                <a href="/dashboard/account" className={linkClass('account')}><MdManageAccounts aria-hidden="true" />{t("sidebar.account")}</a>
                <a href="/dashboard/settings" className={linkClass('settings')}><MdSettings aria-hidden="true" />{t("sidebar.settings")}</a>
                <a href="" className={linkClass('profile')}><MdPerson aria-hidden="true" />{t("sidebar.your-data")}</a>
            </div>
            <div className="profile flex">
                <img src="https://i.pravatar.cc/80?img=12" alt={t("sidebar.img")} />
                <p className='no-select'>{user && `${user.name} ${user.lastname}`}</p>
            </div>
        </aside>
    );
}
