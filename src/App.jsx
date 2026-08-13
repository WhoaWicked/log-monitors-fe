import { useState } from 'react';
import './App.css'
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AlertRulesPage from './pages/AlertRulesPage';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/Navbar';

function ProtectedRoute({ token, children }) {
  if (!token) {
    return <Navigate to='/login' />
  }
  return children
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  return (
    <BrowserRouter>
      <NavBar token={token} onLogout={handleLogout} />
      <Routes>
        <Route
          path='/login'
          element={token ? <Navigate to="/dashboard" /> : <LoginPage onLoginSuccess={handleLoginSuccess} />}
        />
        <Route
          path='/dashboard'
          element={
            <ProtectedRoute token={token}>
              <DashboardPage token={token} />
            </ProtectedRoute>
          } />
        <Route
          path='/alert-rules'
          element={
            <ProtectedRoute token={token}>
              <AlertRulesPage token={token} />
            </ProtectedRoute>
          } />
        <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
