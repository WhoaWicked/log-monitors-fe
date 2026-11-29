import { NavLink } from "react-router-dom"
import { focusRing, secondaryButtonClasses } from "../lib/ui"

const linkClasses = ({ isActive }) =>
    `whitespace-nowrap rounded-md px-2 py-1.5 text-sm font-medium transition-colors sm:px-3 ${focusRing} ${
        isActive
            ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white'
            : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white'
    }`

function NavBar({ token, onLogout }) {
    if (!token) return null
    return (
        <nav className="flex flex-1 items-center gap-1">
            <NavLink to='dashboard' className={linkClasses}>
                Dashboard
            </NavLink>
            <NavLink to='alert-rules' className={linkClasses}>
                Alert Rules
            </NavLink>
            <button
                type="button"
                onClick={onLogout}
                aria-label="Logout"
                title="Logout"
                className={`${secondaryButtonClasses} ml-auto`}
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
                <span className="hidden sm:inline">Logout</span>
            </button>
        </nav>
    )
}

export default NavBar;
