import type { Contact, ContactInput, DashboardStats, User } from './types';

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const response = await fetch(url, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = data && typeof data.error === 'string'
      ? data.error
      : 'Request failed. Please try again.';
    throw new Error(message);
  }
  return data as T;
}

export async function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
  about?: string;
}): Promise<{ token: string; user: User }> {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: User }> {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logoutAccount(): Promise<void> {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } finally {
    authToken = null;
  }
}

export async function updateProfile(payload: {
  name: string;
  phoneNumber: string;
  about: string;
}): Promise<{ user: User }> {
  return request('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function fetchStats(): Promise<DashboardStats> {
  return request('/api/contacts/stats');
}

export async function fetchContacts(params: {
  q?: string;
  field?: 'all' | 'name' | 'email';
  favourite?: boolean;
  sort?: string;
}): Promise<{ contacts: Contact[]; total: number }> {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.field) sp.set('field', params.field);
  if (params.favourite) sp.set('favourite', 'true');
  if (params.sort) sp.set('sort', params.sort);
  return request(`/api/contacts?${sp.toString()}`);
}

export async function createContact(payload: ContactInput): Promise<{ contact: Contact }> {
  return request('/api/contacts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateContact(id: string, payload: ContactInput): Promise<{ contact: Contact }> {
  return request(`/api/contacts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function toggleFavouriteContact(id: string): Promise<{ contact: Contact }> {
  return request(`/api/contacts/${encodeURIComponent(id)}/favourite`, {
    method: 'PATCH',
  });
}

export async function deleteContact(id: string): Promise<void> {
  await request(`/api/contacts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchSpringProjectFiles(): Promise<{ files: string[] }> {
  return request('/api/project/files');
}

export async function fetchSpringProjectFile(filePath: string): Promise<{ path: string; content: string }> {
  return request(`/api/project/file?path=${encodeURIComponent(filePath)}`);
}
