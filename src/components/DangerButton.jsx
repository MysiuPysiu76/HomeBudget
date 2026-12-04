export default function DangerButton({text, onClick}) {
    return (<button className="btn w-100 danger-button" onClick={onClick}>{text}</button>);
}
