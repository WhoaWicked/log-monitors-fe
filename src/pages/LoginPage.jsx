import { useState } from "react";
import { login } from "../api/auth";

export default function LoginPage({ onLoginSuccess }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const token = await login(email, password)
            onLoginSuccess(token)
        } catch (err) {
            alert(err.message)
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email"
            />
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password"
            />
            <button type="submit">Login</button>
        </form>
    );
}