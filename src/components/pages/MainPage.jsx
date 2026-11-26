
import Post from "../Post";
import '../../css/main.css'
import MainDecorationPane from "../MainDecorationPane";
import savingsImage from "../../assets/home-budget-savings.jpeg";
import { MdArrowDownward, MdAccountBalance, MdTag, MdQueryStats, MdDownload, MdRepeat, MdTrackChanges } from "react-icons/md";
import {useTranslation} from "react-i18next";

export default function MainPage() {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;

    const today = new Intl.DateTimeFormat(language, {
        month: 'long',
        year: 'numeric'
    }).format(new Date());

    return (
        <>
            <section className="main">
                <header className="section">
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
                </header>
               
                <div className="section how-to-wrapper">
                    <div className="main-image-wrap">
                        {/* image from: https://www.forbes.pl/technologie/nowoczesnosc-oznacza-oszczednosc/e61h0m5 */}
                        <img className="main-image" src={savingsImage} alt={t("index.how.img")} />
                    </div>
                    <div className="how-to-section">
                        <h2>{t("index.how.title")}</h2>
                        <h3>1. {t("index.how.step-1")}</h3>
                        <MdArrowDownward className="down-icon" size={35} color="#6baf05"/>
                        <h3>2. {t("index.how.step-2")}</h3>
                        <MdArrowDownward className="down-icon" size={35} color="#6baf05"/>
                        <h3>3. {t("index.how.step-3")}</h3>
                    </div>
                </div>
                <div className="section possibilities">
                    <h2 className="text-center">{t("index.functions.title")}</h2>
                    <section className="grid">
                        <MainDecorationPane name={t("index.functions.transactions.title")} desc={t("index.functions.transactions.description")} icon={<MdAccountBalance/>}/>
                        <MainDecorationPane name={t("index.functions.categories.title")} desc={t("index.functions.categories.description")} icon={<MdTag/>}/>
                        <MainDecorationPane name={t("index.functions.statistics.title")} desc={t("index.functions.statistics.description")} icon={<MdQueryStats/>}/>
                        <MainDecorationPane name={t("index.functions.limits.title")} desc={t("index.functions.limits.description")} icon={<MdTrackChanges/>}/>
                        <MainDecorationPane name={t("index.functions.data.title")} desc={t("index.functions.data.description")} icon={<MdDownload/>}/>
                        <MainDecorationPane name={t("index.functions.cyclic.title")} desc={t("index.functions.cyclic.description")} icon={<MdRepeat/>}/>
                    </section>
                </div>
            </section>
        </>
    );
}
