
import LoginForm from "../LoginForm";
import { Link } from "react-router-dom";

export default function LoginPage() {
    return (
        <>
            <section className="auth flex center-x center-y flex-col w-100">
               <section className="auth-card">
                    <h1>Log In</h1>
                    <LoginForm/>
                    <p className="auth-error" role="alert" aria-live="polite"></p>
                    <p className="auth-switch">
                        Nie masz konta? <Link to="/register">Zarejestruj się</Link>
                    </p>
               </section>
            </section>
        </>
    );
}
