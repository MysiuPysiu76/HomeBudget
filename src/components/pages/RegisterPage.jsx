
import { Link } from "react-router-dom";
import Button from "../Button";
import InputBox from "../InputBox";

export default function RegisterPage() {
    return (
        <section className="auth flex center-x center-y flex-col w-100">
            <section className="auth-card">
                <h1>Register</h1>
                <form className="flex flex-col">
                    <InputBox name="E-mail" id="email" type="email" />
                    <InputBox name="Password" id="password" type="password" />
                    <InputBox name="Confirm password" id="confirmPassword" type="password" />
                    <Button text="Create account" type="submit" />
                </form>
                <p className="auth-error" role="alert" aria-live="polite"></p>
                <p className="auth-switch">Masz juz konto? <Link to="/login">Login</Link></p>
            </section>
        </section>
    );
}
