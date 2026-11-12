
export default function InputBox({ name, id, placecholder= "", type = "text"}) {
    return (
        <label className="flex flex-col">
            {name}
            <input type={type} name={id} id={id} placeholder={placecholder} />
        </label>

    );
}
