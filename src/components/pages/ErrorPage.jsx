
import '../../css/error.css'
import catImg from "../../assets/error_cat.png";
import { Link } from 'react-router-dom';

export default function ErrorPage({ title = 'Error 404', message = 'Nie znaleziono tej strony' }) {
    return (
        <section className="error-page">
            <div className="error-panel">
                <section className="error-card-img w-50">
                    {/* image from https://www.dolina-noteci.pl/Jaki-charakter-ma-kot-himalajski-i-jak-o-niego-dbac-blog-pol-1773745710.html */}
                    <img src={catImg} alt="Kot obok komunikatu błędu 404" />
                </section>
                <section className="error-card-text w-50">
                    <h1>{title}</h1>
                    <p>{message}</p>
                    <Link to="/" className="error-back-button">Wróć na stronę główną</Link>
                </section>
            </div>
        </section>
    );
}
