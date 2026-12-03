
import Nav from './components/Nav';
import Footer from './components/Footer';
import MainPage from './components/pages/MainPage';
import LoginPage from './components/pages/LoginPage';
import RegisterPage from './components/pages/RegisterPage';
import ErrorPage from './components/pages/ErrorPage';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './components/pages/Dashboard';

export default function App() {
  return (
    <>
      <main>
        <Nav/>
        <div className="content">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<MainPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/transactions" element={<Dashboard page='transactions' />} />
            <Route path="/dashboard/categories" element={<Dashboard page='categories' />} />
            <Route path="/dashboard/data" element={<Dashboard page='data' />} />
            <Route path="/dashboard/settings" element={<Dashboard page='settings' />} />
            <Route path="/dashboard/limits" element={<Dashboard page='limits' />} />
            <Route path="/dashboard/account" element={<Dashboard page='account' />} />
            <Route path="*" element={<ErrorPage />} />
          </Routes>
        </div>
      </main>
      <Footer/>
    </>
  );
}
