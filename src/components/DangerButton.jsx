export default function DangerButton({text, onClick, icon: Icon, disabled = false}) {
    return (<button type="button" className="btn w-100 danger-button no-select" onClick={onClick} disabled={disabled}>
        {Icon && <Icon className="danger-button-icon" aria-hidden="true"/>}{text}
    </button>);
}
