
import { useState } from 'react'
import Nav from './components/Nav'
import Footer from './components/Footer'

export default function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <main>
        <Nav/>
        <div className="content">
          <p>it works!</p>
        </div>
      </main>
      <Footer/>
    </>
  )
}
