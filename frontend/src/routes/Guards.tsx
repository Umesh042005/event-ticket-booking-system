import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Spinner } from '../components/ui';

export function ProtectedRoute() { const { isAuthenticated, isLoading } = useAuth(); const location = useLocation(); if (isLoading) return <div className="grid min-h-screen place-items-center bg-[#120F0B]"><Spinner /></div>; return isAuthenticated ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />; }
export function AdminRoute() { const { user } = useAuth(); return user?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/events" replace />; }
