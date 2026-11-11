
import { useState } from 'react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import MainPage from './components/pages/MainPage'

export default function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <main>
        <Nav/>
        <div className="content">
          <MainPage/>
        </div>
      </main>
      <Footer/>
    </>
  )
}
