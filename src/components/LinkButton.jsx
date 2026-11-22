
import { Link } from 'react-router-dom';

export default function LinkButton({ link, text }) {
    return (
        <Link to={link} className="text-light link link-button no-select">{text}</Link>
    );
}
