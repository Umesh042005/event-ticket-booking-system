import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Button } from '../components/ui';

export function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [{ to: '/events', label: 'Discover' }, { to: '/bookings', label: 'My Bookings' }, ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: 'Admin Dashboard' }] : [])];
  const initials = user?.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'E';
  return <div className="min-h-screen bg-[#120F0B] text-[#FFF8EA]"><header className="sticky top-0 z-30 border-b border-stone-800/80 bg-[#120F0B]/90 backdrop-blur"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4"><NavLink to="/events" className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400 font-black text-stone-950">E</span><span className="text-xl font-black tracking-tight">evently<span className="text-amber-400">.</span></span></NavLink><nav className="hidden items-center gap-2 md:flex">{links.map((link) => <NavItem key={link.to} {...link} />)}</nav><div className="hidden items-center gap-3 md:flex"><NavLink to="/profile" className="flex items-center gap-2 rounded-xl px-2 py-1 text-sm text-stone-300 hover:bg-stone-800"><span className="grid h-8 w-8 place-items-center rounded-full bg-amber-400/15 font-bold text-amber-300">{initials}</span>{user?.name}</NavLink><Button variant="secondary" onClick={logout}>Log out</Button></div><button className="rounded-lg p-2 text-amber-100 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">☰</button></div>{open && <nav className="border-t border-stone-800 px-5 pb-4 md:hidden">{links.map((link) => <NavItem key={link.to} {...link} onClick={() => setOpen(false)} />)}<button className="mt-2 w-full rounded-xl bg-stone-800 px-4 py-3 text-left text-stone-200" onClick={logout}>Log out</button></nav>}</header><main className="mx-auto max-w-7xl px-5 py-8 md:py-12"><Outlet /></main></div>;
}

function NavItem({ to, label, onClick }: { to: string; label: string; onClick?: () => void }) { return <NavLink to={to} onClick={onClick} className={({ isActive }) => `block rounded-xl px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-amber-400/10 text-amber-300' : 'text-stone-300 hover:bg-stone-800 hover:text-amber-100'}`}>{label}</NavLink>; }
