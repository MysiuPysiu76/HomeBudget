
import LoginForm from "../LoginForm";
import { Link } from "react-router-dom";
import { useState } from "react";

export default function LoginPage() {
    const [error, setError] = useState("");

    return (
        <section className="auth flex center-x center-y flex-col w-100">
            <section className="auth-card">
                <h1>Log In</h1>
                <LoginForm onError={setError}/>
                {error && <p className="auth-error" role="alert" aria-live="polite">{error}</p>}
                <p className="auth-switch">Nie masz konta? <Link to="/register">Zarejestruj się</Link></p>
            </section>
        </section>
    );
}
