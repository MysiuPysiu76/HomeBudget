
import '../css/nav.css'
import { MdSavings } from "react-icons/md";
import LinkButton from "./LinkButton.jsx";

export default function Nav() {
    return (
        <>
            <nav>
                <div className="right">
                    <MdSavings color="#f4f2f3" size={30}/>
                    <span>
                        <p className="home">Home</p>
                        <p className="budget">Budget</p>
                    </span>
                </div>
                <div className="left">
                    <LinkButton link="/login" text="log in"/>
                </div>
            </nav>
        </>
    );
}
