
import Sidebar from '../dashboard/Sidebar';
import '../../css/dashboard.css';
import Panel from '../dashboard/Panel';
import Settings from '../dashboard/Settings';

export default function Dashboard({ page = "panel" }) {
    
    function getContent(page) {
        switch(page) {
            case "panel": return <Panel />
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
