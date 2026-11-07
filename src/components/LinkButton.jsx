
export default function LinkButton({ link, text }) {
    return (
        <a href={link} className="text-light link">{text}</a>
    );
}
