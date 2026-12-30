import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  UserCircle,
  Code2,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import {
  createContact,
  deleteContact,
  fetchContacts,
  fetchStats,
  logoutAccount,
  toggleFavouriteContact,
  updateContact,
} from './api';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { ContactsView } from './components/ContactsView';
import { ContactFormView } from './components/ContactFormView';
import { ContactDetailView } from './components/ContactDetailView';
import { ProfileView } from './components/ProfileView';
import { SpringSourceView } from './components/SpringSourceView';
import type { Contact, ContactInput, DashboardStats, User, ViewRoute } from './types';

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const VIEW_TITLES: Record<ViewRoute, string> = {
  dashboard: 'Dashboard',
  contacts: 'Contacts',
  add: 'Add Contact',
  edit: 'Edit Contact',
  detail: 'Contact Details',
  profile: 'Profile',
  'spring-source': 'Spring Boot Source',
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showPublicSource, setShowPublicSource] = useState(false);

  const [view, setView] = useState<ViewRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Filter / Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<'all' | 'name' | 'email'>('all');
  const [sortBy, setSortBy] = useState('name_asc');
  const [favouriteOnly, setFavouriteOnly] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const [appError, setAppError] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const loadStats = useCallback(async () => {
    if (!user) return;
    setLoadingStats(true);
    setAppError(null);
    try {
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      setAppError(err instanceof Error ? err.message : 'Unable to load dashboard summary.');
    } finally {
      setLoadingStats(false);
    }
  }, [user]);

  const loadContacts = useCallback(async () => {
    if (!user) return;
    setLoadingContacts(true);
    setAppError(null);
    try {
      const res = await fetchContacts({
        q: searchQuery.trim(),
        field: searchField,
        favourite: favouriteOnly,
        sort: sortBy,
      });
      setContacts(res.contacts);
    } catch (err) {
      setAppError(err instanceof Error ? err.message : 'Unable to load contacts.');
    } finally {
      setLoadingContacts(false);
    }
  }, [user, searchQuery, searchField, favouriteOnly, sortBy]);

  useEffect(() => {
    if (user && view === 'dashboard') {
      loadStats();
    }
  }, [user, view, loadStats]);

  useEffect(() => {
    if (user && view === 'contacts') {
      const timer = window.setTimeout(() => {
        loadContacts();
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [user, view, loadContacts]);

  function navigate(next: ViewRoute) {
    setView(next);
    setMobileMenuOpen(false);
    setAppError(null);
  }

  function handleAuthenticated(authenticatedUser: User) {
    setUser(authenticatedUser);
    setShowPublicSource(false);
    setView('dashboard');
    notify(`Signed in as ${authenticatedUser.name}`);
  }

  async function handleLogout() {
    await logoutAccount();
    setUser(null);
    setStats(null);
    setContacts([]);
    setSelectedContact(null);
    setSearchQuery('');
    setFavouriteOnly(false);
    setView('dashboard');
  }

  async function handleCreateContact(payload: ContactInput) {
    const res = await createContact(payload);
    notify(`Saved ${res.contact.name}.`);
    setSelectedContact(res.contact);
    await Promise.all([loadStats(), loadContacts()]);
    navigate('contacts');
  }

  async function handleUpdateContact(payload: ContactInput) {
    if (!selectedContact) return;
    const res = await updateContact(selectedContact.id, payload);
    setSelectedContact(res.contact);
    notify(`Updated ${res.contact.name}.`);
    await Promise.all([loadStats(), loadContacts()]);
    navigate('detail');
  }

  async function handleToggleFavourite(contact: Contact) {
    try {
      const res = await toggleFavouriteContact(contact.id);
      setContacts((prev) => prev.map((c) => (c.id === res.contact.id ? res.contact : c)));
      setSelectedContact((prev) => (prev && prev.id === res.contact.id ? res.contact : prev));
      setStats((prev) =>
        prev
          ? {
              ...prev,
              favouriteContacts: Math.max(
                0,
                prev.favouriteContacts + (res.contact.favourite ? 1 : -1)
              ),
              recentContacts: prev.recentContacts.map((c) =>
                c.id === res.contact.id ? res.contact : c
              ),
            }
          : prev
      );
      notify(res.contact.favourite ? `Starred ${res.contact.name}.` : `Removed star from ${res.contact.name}.`);
    } catch (err) {
      setAppError(err instanceof Error ? err.message : 'Unable to update star status.');
    }
  }

  async function handleDeleteContact(contactId: string) {
    await deleteContact(contactId);
    setContacts((prev) => prev.filter((c) => c.id !== contactId));
    setSelectedContact((prev) => (prev && prev.id === contactId ? null : prev));
    notify('Contact deleted.');
    await loadStats();
    if (view === 'detail') {
      navigate('contacts');
    }
  }

  // Unauthenticated public views
  if (!user) {
    if (showPublicSource) {
      return (
        <div className="min-h-screen scm-canvas-bg text-slate-100">
          <header className="bg-[#080c14]/85 backdrop-blur-md border-b border-white/10 px-6 h-16 flex items-center justify-between gap-6 sticky top-0 z-20">
            <span className="text-lg font-bold tracking-tight text-white font-display whitespace-nowrap">
              SmartContact
            </span>
            <button
              type="button"
              onClick={() => setShowPublicSource(false)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap cursor-pointer"
            >
              Sign In
            </button>
          </header>
          <main className="max-w-7xl mx-auto px-6 py-10">
            <SpringSourceView showBackButton onBack={() => setShowPublicSource(false)} />
          </main>
        </div>
      );
    }

    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        onOpenSourcePreview={() => setShowPublicSource(true)}
      />
    );
  }

  const navItems: { id: ViewRoute; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'add', label: 'Add Contact', icon: UserPlus },
    { id: 'profile', label: 'Profile', icon: UserCircle },
    { id: 'spring-source', label: 'Spring Boot Source', icon: Code2 },
  ];

  return (
    <div className="min-h-screen scm-canvas-bg text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 scm-sidebar-bg border-r border-white/10 text-slate-200">
        <div className="h-16 px-6 flex items-center border-b border-white/10">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="text-lg font-bold tracking-tight text-white font-display whitespace-nowrap cursor-pointer"
          >
            SmartContact
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              view === item.id ||
              (item.id === 'contacts' && (view === 'detail' || view === 'edit'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-blue-500/20 text-white ring-1 ring-inset ring-blue-400/35'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-300' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-3 px-1">
            <span className="h-9 w-9 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] scm-sidebar-bg h-full flex flex-col border-r border-white/10 shadow-2xl text-slate-200">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="text-lg font-bold tracking-tight text-white font-display">
                SmartContact
              </span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-blue-500/20 text-white ring-1 ring-inset ring-blue-400/35'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] hover:text-white cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-[#080c14]/80 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-300 hover:text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">Workspace</span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-white truncate">{VIEW_TITLES[view]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {view !== 'add' && (
              <button
                type="button"
                onClick={() => navigate('add')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Contact</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">
          {appError && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-500/30 bg-red-950/50 px-4 py-3 text-sm text-red-300 flex items-center justify-between gap-4"
            >
              <span>{appError}</span>
              <button
                type="button"
                onClick={() => setAppError(null)}
                className="text-red-300 hover:text-white font-medium cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {view === 'dashboard' && (
            <DashboardView
              user={user}
              stats={stats}
              loading={loadingStats}
              onNavigate={navigate}
              onSelectContact={(contact) => {
                setSelectedContact(contact);
                navigate('detail');
              }}
            />
          )}

          {view === 'contacts' && (
            <ContactsView
              contacts={contacts}
              loading={loadingContacts}
              searchQuery={searchQuery}
              searchField={searchField}
              sortBy={sortBy}
              favouriteOnly={favouriteOnly}
              onSearchQueryChange={setSearchQuery}
              onSearchFieldChange={setSearchField}
              onSortChange={setSortBy}
              onFavouriteOnlyChange={setFavouriteOnly}
              onAddNew={() => navigate('add')}
              onView={(contact) => {
                setSelectedContact(contact);
                navigate('detail');
              }}
              onEdit={(contact) => {
                setSelectedContact(contact);
                navigate('edit');
              }}
              onToggleFavourite={handleToggleFavourite}
              onDeleteConfirm={handleDeleteContact}
            />
          )}

          {view === 'add' && (
            <ContactFormView
              mode="add"
              onSave={handleCreateContact}
              onCancel={() => navigate('contacts')}
            />
          )}

          {view === 'edit' && selectedContact && (
            <ContactFormView
              mode="edit"
              initialContact={selectedContact}
              onSave={handleUpdateContact}
              onCancel={() => navigate('detail')}
            />
          )}

          {view === 'detail' && selectedContact && (
            <ContactDetailView
              contact={selectedContact}
              onBack={() => navigate('contacts')}
              onEdit={(contact) => {
                setSelectedContact(contact);
                navigate('edit');
              }}
              onToggleFavourite={handleToggleFavourite}
              onDeleteConfirm={handleDeleteContact}
            />
          )}

          {view === 'profile' && (
            <ProfileView
              user={user}
              onUserUpdated={setUser}
              onNotify={notify}
            />
          )}

          {view === 'spring-source' && <SpringSourceView />}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-lg bg-[#141d30] border border-white/15 text-white px-4 py-3 text-sm font-medium shadow-2xl"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
