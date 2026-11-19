
import Post from "../Post";
import '../../css/main.css'
import MainDecorationPane from "../MainDecorationPane";
import savingsImage from "../../assets/home-budget-savings.jpeg";
import { MdArrowDownward, MdAccountBalance, MdTag, MdQueryStats, MdDownload, MdRepeat, MdTrackChanges } from "react-icons/md";

export default function MainPage() {
    return (
        <>
            <section className="main">
                <header className="section">
                    <div className="title-wrapper">
                        <h1>kontroluj swoj budzet dowmy i finanse razem z nami</h1>
                        <p>HomeBudget jest prostą aplikacją do zarządzania domowym budżetem. Umożliwia śledzenie przychodów i wydatków, ustalanie miesięcznych limitów, przeglądanie historii transakcji oraz sprawdzanie oszczędności. Dzięki jasnym statystykom zawsze wiesz, na co idą Twoje pieniądze.</p>
                    </div>
                    <div className="card-wrapper">
                        <div className="card-heading">
                            <p>podsumwonaie finansowe</p>
                            <p>wrzesien 2026</p>
                        </div>
                        <p>twoje saldo</p>
                        <p className="saldo">2 137,00 zl</p>
                        <div className="summary-totals">
                            <div className="summary-item income">
                                <p>przychdy</p>
                                <p>+ 6900 zl</p>
                            </div>
                            <div className="summary-item expense">
                                <p>wydatki</p>
                                <p>- 3500 zl</p>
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
                        <img className="main-image" src={savingsImage} alt="Skarbonka i polskie banknoty oraz monety" />
                    </div>
                    <div className="how-to-section">
                        <h2>Jak to dziala?</h2>
                        <h3>1. Zaloz konto</h3>
                        <MdArrowDownward className="down-icon" size={35} color="#6baf05"/>
                        <h3>2. Dodawaj transakcje</h3>
                        <MdArrowDownward className="down-icon" size={35} color="#6baf05"/>
                        <h3>3. kontroluj finanse</h3>
                    </div>
                </div>
                <div className="section posibilities">
                    <h2>Wszystko co potrzebujesz do zarzadzania budzetem</h2>
                    <section className="grid">
                        <MainDecorationPane name="tranzakcje" desc="Dodawaj, edytuj i usuwaj przychody oraz wydatki. Miej pełną historię operacji." icon={<MdAccountBalance/>}/>
                        <MainDecorationPane name="kategorie" desc="Organizuj swoje wydatki według własnych kategorii i kolorów" icon={<MdTag/>}/>
                        <MainDecorationPane name="statystyki" desc="Analizuj swoje finanse za pomocą wykresów i miesięcznych podsumowań." icon={<MdQueryStats/>}/>
                        <MainDecorationPane name="limity budzetowe" desc="Ustalaj limity dla kategorii i otrzymuj ostrzeżenia o ich wykorzystaniu." icon={<MdTrackChanges/>}/>
                        <MainDecorationPane name="export danych" desc="Eksportuj i importuj dane finansowe za pomocą plików CSV." icon={<MdDownload/>}/>
                        <MainDecorationPane name="transakcje cykliczne" desc="Planuj regularne płatności i przychody." icon={<MdRepeat/>}/>
                    </section>
                </div>
            </section>
        </>
    );
}
