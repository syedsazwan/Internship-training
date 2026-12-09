import { Link } from 'react-router-dom'

const Navbar = () => {
  return (
    <nav className="bg-blue-700 text-white p-4 flex justify-center gap-8">
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
      <Link to="/task">Task</Link>
      <Link to="/ai">AI</Link>
      <Link to="/chat">Chat</Link>
      <Link to="/service">Service</Link>
      <Link to="/contact">Contact</Link>
      <Link to="/products">Products</Link>
      <Link to="/login">Login</Link>
    </nav>
  )
}

export default Navbar
