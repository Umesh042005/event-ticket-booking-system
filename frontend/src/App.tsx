import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { AdminRoute, ProtectedRoute } from './routes/Guards';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { EventsPage } from './pages/EventsPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { BookingsPage } from './pages/BookingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard, AdminEventForm } from './pages/AdminPages';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() { return <Routes><Route path="/login" element={<LoginPage />} /><Route path="/register" element={<RegisterPage />} /><Route element={<ProtectedRoute />}><Route element={<AppLayout />}><Route index element={<Navigate to="/events" replace />} /><Route path="events" element={<EventsPage />} /><Route path="events/:id" element={<EventDetailsPage />} /><Route path="bookings" element={<BookingsPage />} /><Route path="profile" element={<ProfilePage />} /><Route element={<AdminRoute />}><Route path="admin" element={<AdminDashboard />} /><Route path="admin/events/new" element={<AdminEventForm />} /><Route path="admin/events/:id/edit" element={<AdminEventForm edit />} /></Route></Route></Route><Route path="*" element={<NotFoundPage />} /></Routes>; }
