import Post from "../fragments/Post.jsx";
import '../../css/main.css'
import {useTranslation} from "react-i18next";

export default function Info() {
    const {t, i18n} = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;

    const today = new Intl.DateTimeFormat(language, {
        month: 'long', year: 'numeric'
    }).format(new Date());

    return (<header className="section">
        <div className="title-wrapper">
            <h1>{t("index.control.title")}</h1>
            <p>{t("index.control.description")}</p>
        </div>
        <div className="card-wrapper">
            <div className="card-heading">
                <p>{t("index.control.panel.summary")}</p>
                <p>{today}</p>
            </div>
            <p>{t("index.control.panel.balance")}</p>
            <p className="saldo">2 137,00 zl</p>
            <div className="summary-totals">
                <div className="summary-item income">
                    <p>{t("index.control.panel.income")}</p>
                    <p>+ 6973 zl</p>
                </div>
                <div className="summary-item expense">
                    <p>{t("index.control.panel.expenses")}</p>
                    <p>- 3529 zl</p>
                </div>
            </div>
            <div className="posts">
                <Post height={73}/>
                <Post height={43}/>
                <Post height={100}/>
                <Post height={76}/>
                <Post height={90}/>
                <Post height={40}/>
                <Post height={120}/>
                <Post height={63}/>
            </div>
        </div>
    </header>);
}
