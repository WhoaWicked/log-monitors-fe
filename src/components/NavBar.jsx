import { Link } from "react-router-dom"

function NavBar({ token, onLogout }) {
    if (!token) return null
    return (
        <nav>
            <Link to='dashboard'>Dashboard</Link>
            {' | '}
            <Link to='alert-rules'>Alert Rules</Link>
            {' | '}
            <button onClick={onLogout}>Logout</button>
        </nav >
    )
}

export default NavBar;