
export default function Button({ text, type = "button" }) {
    return (
        <button type={type} className="btn w-100">{text}</button>
    );
}
