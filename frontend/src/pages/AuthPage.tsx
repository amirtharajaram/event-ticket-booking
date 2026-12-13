import { useState, type FormEvent } from 'react';
import { ErrorNote } from '../components/ErrorNote';
import { useAuth } from '../lib/auth';

export function AuthPage() {
  const { signIn } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  const registering = mode === 'register';

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    try {
      await signIn(mode, Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="flex flex-col justify-center bg-ink p-8 text-paper md:p-16">
        <p className="font-semibold uppercase tracking-widest text-brand">Stubhouse</p>
        <h1 className="mt-3 font-display text-4xl font-black leading-tight md:text-6xl">Your next night out starts here.</h1>
        <p className="mt-4 max-w-md text-paper/70">Concerts, conferences, matches and plays. Pick your seats in seconds.</p>
      </section>
      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
          <h2 className="font-display text-2xl font-bold">{registering ? 'Create account' : 'Welcome back'}</h2>
          {registering && <label className="label">Name<input className="input" name="name" required autoComplete="name" /></label>}
          <label className="label">Email<input className="input" type="email" name="email" required autoComplete="email" /></label>
          <label className="label">Password
            <input className="input" type="password" name="password" required minLength={registering ? 8 : 1} autoComplete={registering ? 'new-password' : 'current-password'} />
          </label>
          <ErrorNote message={error} />
          <button className="btn-primary w-full">{registering ? 'Sign up' : 'Log in'}</button>
          <button type="button" className="w-full text-sm text-ink/60 underline" onClick={() => { setMode(registering ? 'login' : 'register'); setError(''); }}>
            {registering ? 'Already have an account? Log in' : 'New here? Create an account'}
          </button>
        </form>
      </section>
    </main>
  );
}
