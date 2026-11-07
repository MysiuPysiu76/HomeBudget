
import { useState } from 'react'
import Nav from './components/Nav'

export default function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <main>
        <Nav/>
        <p>it works!</p>
      </main>
      <p>ddd</p>
    </>
  )
}
