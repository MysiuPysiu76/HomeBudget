
import '../css/nav.css'
import { MdSavings } from "react-icons/md";
import LinkButton from "./LinkButton.jsx";
import { useContext } from 'react';
import { AuthContext } from '../AuthContext.js';

export default function Nav() {
    const { user, logout } = useContext(AuthContext);

    return (
        <>
            <nav>
                <div className="right">
                    <MdSavings color="#f4f2f3" size={30}/>
                    <span>
                        <a href="/" className='flex'>
                            <p className="home">Home</p>
                            <p className="budget">Budget</p>
                        </a>
                    </span>
                </div>
                <div className="left">
                    {user ? (<>
                            <LinkButton link="/dashboard" text="panel"/>
                            <button className="link link-button logout-btn no-select" onClick={logout}>Log out</button>
                        </>
                    ) : (
                        <LinkButton link="/login" text="log in"/>
                    )}
                </div>
            </nav>
        </>
    );
}
