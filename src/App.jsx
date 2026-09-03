import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AlertRulesPage from './pages/AlertRulesPage';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ThemeToggle from './components/ThemeToggle';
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
      <div className="flex min-h-svh flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <header className="flex items-center gap-4 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <NavBar token={token} onLogout={handleLogout} />
          <div className="ml-auto">
            <ThemeToggle theme={theme} onChange={setTheme} />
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
