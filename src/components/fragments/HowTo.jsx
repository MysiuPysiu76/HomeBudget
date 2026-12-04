import '../../css/main.css'
import savingsImage from "../../assets/home-budget-savings.jpeg";
import {MdArrowDownward} from "react-icons/md";
import {useTranslation} from "react-i18next";

export default function HowTo() {
    const {t} = useTranslation();

    return (<div className="section how-to-wrapper">
        <div className="main-image-wrap">
            {/* image from: https://www.forbes.pl/technologie/nowoczesnosc-oznacza-oszczednosc/e61h0m5 */}
            <img className="main-image" src={savingsImage} alt={t("index.how.img")}/>
        </div>
        <div className="how-to-section">
            <h2>{t("index.how.title")}</h2>
            <h3>1. {t("index.how.step-1")}</h3>
            <MdArrowDownward className="down-icon" size={35} color="#6baf05"/>
            <h3>2. {t("index.how.step-2")}</h3>
            <MdArrowDownward className="down-icon" size={35} color="#6baf05"/>
            <h3>3. {t("index.how.step-3")}</h3>
        </div>
    </div>);
}
