
import { Link } from 'react-router-dom';

export default function LinkButton({ link, text, className }) {
    return (
        <Link to={link} className={className + " text-light link link-button no-select"}>{text}</Link>
    );
}
