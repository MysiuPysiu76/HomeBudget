import '../../css/main.css'
import MainDecorationPane from "./MainDecorationPane.jsx";
import {useTranslation} from "react-i18next";
import {MdAccountBalance, MdDownload, MdQueryStats, MdRepeat, MdTag, MdTrackChanges} from "react-icons/md";

export default function Possibilities() {
    const {t} = useTranslation();

    return (<div className="section possibilities">
        <h2 className="text-center">{t("index.functions.title")}</h2>
        <section className="grid">
            <MainDecorationPane name={t("index.functions.transactions.title")}
                                desc={t("index.functions.transactions.description")} icon={<MdAccountBalance/>}/>
            <MainDecorationPane name={t("index.functions.categories.title")}
                                desc={t("index.functions.categories.description")} icon={<MdTag/>}/>
            <MainDecorationPane name={t("index.functions.statistics.title")}
                                desc={t("index.functions.statistics.description")} icon={<MdQueryStats/>}/>
            <MainDecorationPane name={t("index.functions.limits.title")}
                                desc={t("index.functions.limits.description")} icon={<MdTrackChanges/>}/>
            <MainDecorationPane name={t("index.functions.data.title")} desc={t("index.functions.data.description")}
                                icon={<MdDownload/>}/>
            <MainDecorationPane name={t("index.functions.cyclic.title")}
                                desc={t("index.functions.cyclic.description")} icon={<MdRepeat/>}/>
        </section>
    </div>);
}
