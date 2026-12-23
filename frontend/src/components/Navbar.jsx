import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const Navbar = () => {
  const navigate = useNavigate();
  const { logout: logoutFromContext } = useAuth();

  const logout = async () => {
    await logoutFromContext();
    navigate("/login");
  };

  return (
    <div className="flex h-12 items-center justify-between border-b border-border bg-bg px-4 sm:px-6">
      <Link to="/">
        <Logo size="text-[15px]" />
      </Link>

      <div className="flex items-center gap-6 text-sm">
        <Link to="/" className="text-muted transition-all hover:text-white">Home</Link>
        <Link to="/practice" className="text-muted transition-all hover:text-white">Practice</Link>
        <button onClick={logout} className="text-muted transition-all hover:text-white">Log out</button>
      </div>
    </div>
  )
}

export default Navbar
