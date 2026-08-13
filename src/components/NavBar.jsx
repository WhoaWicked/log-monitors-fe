import { Link } from "react-router-dom"

function NavBar({ token, onLogout }) {
    if (!token) return null
    return (
        <nav className="flex items-center gap-1">
            <Link
                to='dashboard'
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
                Dashboard
            </Link>
            <Link
                to='alert-rules'
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
                Alert Rules
            </Link>
            <button
                onClick={onLogout}
                className="ml-2 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
                Logout
            </button>
        </nav>
    )
}

export default NavBar;
