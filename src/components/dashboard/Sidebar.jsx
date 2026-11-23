
import { useContext } from 'react';
import { MdDashboard, MdReceiptLong, MdCategory, MdSavings, MdSettings, MdPerson } from 'react-icons/md';
import { AuthContext } from '../../AuthContext';
import '../../css/sidebar.css';

export default function Sidebar({selected}) {
    const { user } = useContext(AuthContext);
    const linkClass = (name) => `flex no-select ${selected === name ? 'selected' : ''}`;

    return (
        <aside className="sidebar flex flex-col">
            <div className="flex flex-col w-100">
                <h3 className='no-select'>menu</h3>
                <a href="/dashboard" className={linkClass('panel')}><MdDashboard aria-hidden="true" />Pulpit</a>
                <a href="" className={linkClass('transactions')}><MdReceiptLong aria-hidden="true" />Transakcje</a>
                <a href="" className={linkClass('categories')}><MdCategory aria-hidden="true" />Kategorie</a>
                <a href="" className={linkClass('budgets')}><MdSavings aria-hidden="true" />Limity budżetu</a>
                <a href="/dashboard/settings" className={linkClass('settings')}><MdSettings aria-hidden="true" />Ustawienia</a>
                <a href="" className={linkClass('profile')}><MdPerson aria-hidden="true" />Twoje dane</a>
            </div>
            <div className="profile flex">
                <img src="https://i.pravatar.cc/80?img=12" alt="user profile image" />
                <p className='no-select'>{user && `${user.name} ${user.lastname}`}</p>
            </div>
        </aside>
    );
}
