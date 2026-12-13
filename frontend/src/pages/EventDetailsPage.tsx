import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { api } from '../lib/api';
import type { Event } from '../types';
import { ApiError } from '../types';
import { Badge, Button, Card, ErrorState, Input, Modal, Skeleton } from '../components/ui';

export function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.getEvent(Number(id)).then(setEvent).catch((err: unknown) => setError(err instanceof Error ? err.message : 'Event not found.')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton className="h-96" />;
  if (error || !event) return <ErrorState message={error || 'Event not found.'} onRetry={() => window.location.reload()} />;
  const currentEvent = event;
  const soldOut = currentEvent.availableSeats <= 0;

  async function book() {
    if (!isAuthenticated) { navigate('/login', { state: { from: { pathname: `/events/${currentEvent.id}` } } }); return; }
    setSubmitting(true); setError('');
    try { await api.createBooking(currentEvent.id, tickets); setSuccess(true); setConfirm(false); setEvent({ ...currentEvent, availableSeats: currentEvent.availableSeats - tickets }); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Booking failed.'); }
    finally { setSubmitting(false); }
  }

  return <div><button onClick={() => navigate(-1)} className="mb-6 text-sm font-bold text-amber-300 hover:text-amber-200">← Back to discover</button><div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]"><div className="min-h-80 rounded-3xl bg-gradient-to-br from-amber-500/50 via-orange-950 to-stone-950 p-8"><Badge>{currentEvent.category}</Badge><h1 className="mt-32 text-4xl font-black text-amber-50">{currentEvent.name}</h1></div><Card><div className="flex items-center justify-between"><Badge tone={soldOut ? 'danger' : 'success'}>{soldOut ? 'Sold out' : `${currentEvent.availableSeats} available seats`}</Badge><span className="text-2xl font-black text-amber-300">₹{Number(currentEvent.ticketPrice).toLocaleString()}</span></div><dl className="mt-7 space-y-4 text-sm"><Info label="When" value={new Date(currentEvent.dateTime).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })} /><Info label="Where" value={currentEvent.venue} /><Info label="Capacity" value={`${currentEvent.availableSeats} of ${currentEvent.totalSeats} seats available`} /></dl><div className="mt-8 border-t border-stone-800 pt-6"><Input label="Tickets" type="number" min="1" max={currentEvent.availableSeats} value={tickets} onChange={(e) => setTickets(Math.max(1, Math.min(currentEvent.availableSeats || 1, Number(e.target.value) || 1)))} disabled={soldOut} /><p className="mt-3 text-sm text-stone-400">Estimated total <strong className="text-amber-200">₹{(Number(currentEvent.ticketPrice) * tickets).toLocaleString()}</strong></p><Button className="mt-5 w-full" disabled={soldOut || tickets > currentEvent.availableSeats} onClick={() => setConfirm(true)}>{soldOut ? 'Sold out' : 'Book tickets'}</Button>{error && <p className="mt-4 rounded-xl bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}{success && <p className="mt-4 rounded-xl bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Booking confirmed. <button className="font-bold underline" onClick={() => navigate('/bookings')}>View my bookings</button></p>}</div></Card></div>{confirm && <Modal title="Confirm your booking" onClose={() => setConfirm(false)}><p className="text-stone-300">You’re booking {tickets} ticket{tickets > 1 ? 's' : ''} for <strong className="text-amber-100">{currentEvent.name}</strong>.</p><p className="mt-3 text-2xl font-black text-amber-300">₹{(Number(currentEvent.ticketPrice) * tickets).toLocaleString()}</p><div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={() => setConfirm(false)}>Not yet</Button><Button loading={submitting} onClick={() => void book()}>Confirm booking</Button></div></Modal>}</div>;
}

function Info({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs uppercase tracking-wider text-stone-500">{label}</dt><dd className="mt-1 text-amber-50">{value}</dd></div>; }
