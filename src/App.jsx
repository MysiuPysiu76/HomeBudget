
import Nav from './components/Nav';
import Footer from './components/Footer';
import MainPage from './components/pages/MainPage';
import LoginPage from './components/pages/LoginPage';
import RegisterPage from './components/pages/RegisterPage';
import ErrorPage from './components/pages/ErrorPage';
import { Routes, Route } from 'react-router-dom';

export default function App() {
  return (
    <>
      <main>
        <Nav/>
        <div className="content h-100">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<MainPage />} />
            <Route path="*" element={<ErrorPage />} />
          </Routes>
        </div>
      </main>
      <Footer/>
    </>
  );
}
