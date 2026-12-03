import '../../css/dashboard.css';
import Sidebar from '../dashboard/Sidebar';
import Panel from '../dashboard/Panel';
import Settings from '../dashboard/Settings';
import Account from '../dashboard/Account';
import Categories from "../dashboard/Categories.jsx";
import Transactions from '../dashboard/Transactions.jsx';
import Data from '../dashboard/Data.jsx';
import ErrorPage from '../pages/ErrorPage';
import {useContext} from "react";
import {AuthContext} from "../../AuthContext.js";
import BudgetLimits from "../dashboard/BudgetLimits.jsx";

export default function Dashboard({page = "panel"}) {
    const {user, loading} = useContext(AuthContext);
    if (loading) return <></>;
    if (!user) return <ErrorPage/>;

    function getContent(page) {
        switch (page) {
            case "panel": return <Panel/>
            case "categories": return <Categories/>
            case "transactions": return <Transactions/>
            case "data": return <Data/>
            case "settings": return <Settings/>
            case "account": return <Account/>
            case "limits": return <BudgetLimits/>
        }
    }

    return (
        <section className="dashboard w-100 flex">
            <Sidebar selected={page}/>
            {getContent(page)}
        </section>);
}
