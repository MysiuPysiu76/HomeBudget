
import Sidebar from '../dashboard/Sidebar';
import '../../css/dashboard.css';
import Panel from '../dashboard/Panel';
import Settings from '../dashboard/Settings';
import Categories from "../dashboard/Categories.jsx";

export default function Dashboard({ page = "panel" }) {
    
    function getContent(page) {
        switch(page) {
            case "panel": return <Panel />
            case "categories": return <Categories />
            case "settings": return <Settings />
        }
    }

    return (
        <section className="dashboard w-100 flex">
            <Sidebar selected={page} />
            {getContent(page)}
        </section>
    );
}
