import type { AuthResponse, Booking, Event, EventFilters, RegisterResponse } from '../types';
import { ApiError } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:4000/api';
let unauthorizedHandler: (() => void) | undefined;

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

function token() {
  return localStorage.getItem('evently_token');
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  const authToken = token();
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;
  const body: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) unauthorizedHandler?.();
    const message = typeof body === 'object' && body !== null && 'error' in body
      ? String(body.error)
      : 'Something went wrong. Please try again.';
    throw new ApiError(response.status, message);
  }
  return body as T;
}

const json = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });

export const api = {
  register: (body: { name: string; email: string; password: string }) => request<RegisterResponse>('/auth/register', json(body)),
  login: (body: { email: string; password: string }) => request<AuthResponse>('/auth/login', json(body)),
  listEvents: () => request<Event[]>('/events'),
  searchEvents: (filters: EventFilters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
    return request<Event[]>(`/events/search?${params.toString()}`);
  },
  getEvent: async (id: number) => {
    const events = await api.listEvents();
    const event = events.find((item) => item.id === id);
    if (!event) throw new ApiError(404, 'Event not found');
    return event;
  },
  createEvent: (body: Omit<Event, 'id' | 'availableSeats'>) => request<Event>('/events', { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
  updateEvent: (id: number, body: Pick<Event, 'eventCode' | 'name' | 'venue' | 'category' | 'dateTime' | 'ticketPrice'>) => request<Event>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
  deleteEvent: (id: number) => request<void>(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: number, seats: number) => request<Event>(`/events/${id}/add-seats`, json({ seats })),
  createBooking: (id: number, tickets: number) => request<Booking>(`/events/${id}/book`, json({ tickets })),
  getMyBookings: () => request<Booking[]>('/bookings/me'),
  cancelBooking: (id: number) => request<Booking>(`/bookings/${id}/cancel`, json({})),
};
