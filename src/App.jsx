
import Nav from './components/Nav'
import Footer from './components/Footer'
import MainPage from './components/pages/MainPage'
import LoginPage from './components/pages/LoginPage'
import RegisterPage from './components/pages/RegisterPage'
import { Routes, Route, Navigate } from 'react-router-dom'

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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      <Footer/>
    </>
  )
}
