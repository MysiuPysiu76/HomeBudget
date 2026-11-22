
import Sidebar from '../dashboard/Sidebar';
import '../../css/dashboard.css';
import Panel from '../dashboard/Panel';

export default function Dashboard() {
    

    return (
        <section className="dashboard w-100 flex">
            <Sidebar />
            <Panel />
        </section>
    );
}
