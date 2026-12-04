import '../../css/main.css'
import Possibilities from "../fragments/Possibilities.jsx";
import HowTo from "../fragments/HowTo.jsx";
import Info from "../fragments/Info.jsx";

export default function MainPage() {
    return (<section className="main">
        <Info/>
        <HowTo/>
        <Possibilities/>
    </section>);
}
