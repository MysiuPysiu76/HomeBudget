import '../../css/dashboard.css';
import Sidebar from '../dashboard/Sidebar';
import Panel from '../dashboard/Panel';
import Settings from '../dashboard/Settings';
import Categories from "../dashboard/Categories.jsx";
import ErrorPage from '../pages/ErrorPage';
import {useContext} from "react";
import {AuthContext} from "../../AuthContext.js";

export default function Dashboard({page = "panel"}) {
    const {user} = useContext(AuthContext);
    if (!user) return <ErrorPage/>;

    function getContent(page) {
        switch (page) {
            case "panel": return <Panel/>
            case "categories": return <Categories/>
            case "settings": return <Settings/>
        }
    }

    return (
        <section className="dashboard w-100 flex">
            <Sidebar selected={page}/>
            {getContent(page)}
        </section>);
}
