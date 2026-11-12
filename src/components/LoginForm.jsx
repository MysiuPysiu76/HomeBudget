
import InputBox from "./InputBox";
import Button from "./Button";

export default function LoginForm() {
    return (
        <form className="flex flex-col" action="login" method="POST">
            <InputBox name="E-mail" id="name" type="email"/>
            <InputBox name="Password" id="password" type="password"/>
            <Button text="Log in" type="submit"/>
        </form>
    );
}
