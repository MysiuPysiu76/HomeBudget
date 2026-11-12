
import { useState } from 'react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import MainPage from './components/pages/MainPage'
import LoginPage from './components/pages/LoginPage'
import { Routes, Route } from 'react-router-dom'

export default function App() {
  return (
    <>
      <main>
        <Nav/>
        <div className="content">
          <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </div>
      </main>
      <Footer/>
    </>
  )
}
