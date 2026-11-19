
export default function Button({ text, type = "button", disabled = false }) {
    return (
        <button type={type} className="btn w-100" disabled={disabled}>{text}</button>
    );
}
