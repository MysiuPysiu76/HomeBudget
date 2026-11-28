import '../../css/error.css'
import catImg from "../../assets/error_cat.png";
import {Link} from 'react-router-dom';
import {useTranslation} from "react-i18next";

export default function ErrorPage({title = "error.404.title", message = "error.404.message"}) {
    const {t} = useTranslation();

    return (<section className="error-page">
        <div className="error-panel">
            <section className="error-card-img w-50">
                {/* image from https://www.dolina-noteci.pl/Jaki-charakter-ma-kot-himalajski-i-jak-o-niego-dbac-blog-pol-1773745710.html */}
                <img src={catImg} alt={t("error.img")}/>
            </section>
            <section className="error-card-text w-50">
                <h1>{t(title)}</h1>
                <p>{t(message)}</p>
                <Link to="/" className="error-back-button">{t("error.back")}</Link>
            </section>
        </div>
    </section>);
}
