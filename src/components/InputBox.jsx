
export default function InputBox( {name, id, placeholder = "", type = "text", value = "", onChange = () => {}, required = false, minLength = 0, maxLength = 256, autoComplete }) {
    return (
        <label className="flex flex-col">
            {name}
            <input
                type={type}
                name={id} id={id}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                minLength={minLength}
                maxLength={maxLength}
                autoComplete={autoComplete}/>
        </label>

    );
}
