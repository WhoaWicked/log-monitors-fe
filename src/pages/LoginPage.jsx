import { useState } from "react";
import { login } from "../api/auth";
import Logo from "../components/Logo";
import Spinner from "../components/Spinner";
import { cardClasses, inputClasses, labelClasses, primaryButtonClasses } from "../lib/ui";

export default function LoginPage({ onLoginSuccess, sessionExpired }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const token = await login(email, password)
            onLoginSuccess(token)
        } catch (err) {
            setIsSubmitting(false)
            alert(err.message)
        }
    }
    return (
        <div className="flex min-h-[70svh] items-center justify-center">
            <div className="w-full max-w-sm space-y-6">
                <div className="flex flex-col items-center gap-3 text-center">
                    <Logo className="size-10" />
                    <div className="space-y-1">
                        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                            Log in to Log Monitor
                        </h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            Watch your logs and alerts in real time.
                        </p>
                    </div>
                </div>

                {sessionExpired && (
                    <p
                        role="status"
                        className="rounded-md border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-800 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200"
                    >
                        Your session has expired. Please log in again.
                    </p>
                )}

                <form onSubmit={handleSubmit} className={`${cardClasses} space-y-4 p-6`}>
                    <div className="space-y-1.5">
                        <label htmlFor="email" className={labelClasses}>
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className={inputClasses}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="password" className={labelClasses}>
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={inputClasses}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`${primaryButtonClasses} w-full`}
                    >
                        {isSubmitting && <Spinner />}
                        {isSubmitting ? 'Logging in…' : 'Log in'}
                    </button>
                </form>
            </div>
        </div>
    );
}
