
import '../css/footer.css'
import {useTranslation} from "react-i18next";

export default function Footer() {
    const { t } = useTranslation();

    return (
        <>
            <footer>
                <div className="top">
                    <div className="right">
                        <p className="title">HomeBudget</p>
                        <p>{t("footer.edu-project")}</p>
                    </div>
                    <div className="center">
                        <p className="header">{t("footer.documents")}</p>
                        <a href="">{t("footer.cookies")}</a>
                        <a href="">{t("footer.privacy")}</a>
                    </div>
                    <div className="left">
                        <p className="header">{t("footer.social-media")}</p>
                        <a href="https://x.com">Twitter</a>
                        <a href="https://instagram.com">Instagram</a>
                        <a href="https://facebook.com">Facebook</a>
                    </div>
                </div>
                <hr/>
                <div className="bottom">
                    <p>&copy; <span id="year">2026</span> Home Budget</p>
                    <p>{t("footer.rights")}</p>
                </div>
            </footer>
        </>
    );
}
