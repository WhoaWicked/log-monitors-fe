import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AlertRulesPage from './pages/AlertRulesPage';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ThemeToggle from './components/ThemeToggle';
import Logo from './components/Logo';
import { useTheme } from './hooks/useTheme';

function ProtectedRoute({ token, children }) {
  if (!token) {
    return <Navigate to='/login' />
  }
  return children
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [sessionExpired, setSessionExpired] = useState(false);
  const { theme, setTheme } = useTheme();

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken)
    setSessionExpired(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  const handleAuthError = () => {
    localStorage.removeItem('token')
    setToken(null)
    setSessionExpired(true)
  }

  return (
    <BrowserRouter>
      <div className="flex min-h-svh flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
          <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-1.5 px-3 sm:gap-6 sm:px-4">
            <div className="hidden items-center gap-2 min-[420px]:flex">
              <Logo />
              <span className="hidden text-sm font-semibold tracking-tight sm:inline">Log Monitor</span>
            </div>
            <NavBar token={token} onLogout={handleLogout} />
            <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
              {/* Pages render into this through <HeaderSlot> */}
              <div id="header-status" className="flex empty:hidden" />
              <ThemeToggle theme={theme} onChange={setTheme} />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          <Routes>
            <Route
              path='/login'
              element={token ? <Navigate to="/dashboard" /> : <LoginPage onLoginSuccess={handleLoginSuccess} sessionExpired={sessionExpired} />}
            />
            <Route
              path='/dashboard'
              element={
                <ProtectedRoute token={token}>
                  <DashboardPage token={token} onAuthError={handleAuthError} />
                </ProtectedRoute>
              } />
            <Route
              path='/alert-rules'
              element={
                <ProtectedRoute token={token}>
                  <AlertRulesPage token={token} onAuthError={handleAuthError} />
                </ProtectedRoute>
              } />
            <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App
