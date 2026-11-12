
import LoginForm from "../LoginForm";

export default function LoginPage() {
    return (
        <>
            <section className="auth flex center-x center-y flex-col w-100">
               <section className="auth-card">
                    <h1>Log In</h1>
                    <LoginForm/>
               </section>
            </section>
        </>
    );
}
