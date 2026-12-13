import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { useAuth } from './lib/auth';
import { AuthPage } from './pages/AuthPage';
import { BookingsPage } from './pages/BookingsPage';
import { EventsPage } from './pages/EventsPage';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-semibold ${isActive ? 'text-brand' : 'text-ink/70 hover:text-ink'}`;

export function App() {
  const { user, signOut } = useAuth();
  if (!user) return <AuthPage />;

  return (
    <>
      <nav className="sticky top-0 z-10 border-b border-ink/10 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="mr-auto font-display text-xl font-black">Stubhouse</span>
          <NavLink to="/" end className={navClass}>Events</NavLink>
          <NavLink to="/bookings" className={navClass}>My bookings</NavLink>
          <span className="hidden text-sm text-ink/50 sm:inline">{user.name}{user.role === 'admin' && ' · admin'}</span>
          <button type="button" className="btn-ghost" onClick={signOut}>Log out</button>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<EventsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
