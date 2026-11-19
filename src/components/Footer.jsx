
import '../css/footer.css'

export default function Footer() {
    return (
        <>
            <footer>
                <div className="top">
                    <div className="right">
                        <p className="title">HomeBudget</p>
                        <p>Educational project </p>
                    </div>
                    <div className="center">
                        <p className="header">Usefull documents</p>
                        <a href="">About Cookies</a>
                        <a href="">Privacy Policy</a>
                    </div>
                    <div className="left">
                        <p className="header">Our social media</p>
                        <a href="https://x.com">Twitter</a>
                        <a href="https://instagram.com">Instagram</a>
                        <a href="https://facebook.com">Facebook</a>
                    </div>
                </div>
                <hr/>
                <div className="bottom">
                    <p>&copy; <span id="year">2026</span> Home Budget</p>
                    <p>All Rights Reserved</p>
                </div>
            </footer>
        </>
    );
}
