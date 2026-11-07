
export default function LinkButton({ link, text }) {
    return (
        <a href={link} className="text-light link link-button">{text}</a>
    );
}
