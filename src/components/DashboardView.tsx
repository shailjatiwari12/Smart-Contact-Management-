import { Plus, ArrowRight, Star } from 'lucide-react';
import type { Contact, DashboardStats, User, ViewRoute } from '../types';

interface DashboardViewProps {
  user: User;
  stats: DashboardStats | null;
  loading: boolean;
  onNavigate: (view: ViewRoute) => void;
  onSelectContact: (contact: Contact) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function DashboardView({
  user,
  stats,
  loading,
  onNavigate,
  onSelectContact,
}: DashboardViewProps) {
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Here is a quick overview of your personal contact directory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('add')}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Contact</span>
        </button>
      </div>

      {/* Flat Single-Elevation KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="scm-surface border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-slate-400">Total Saved Contacts</p>
          {loading ? (
            <div className="mt-3 h-9 w-20 bg-white/10 rounded animate-pulse" />
          ) : (
            <p className="mt-2 text-3xl font-semibold tracking-tight text-white tabular-nums">
              {stats?.totalContacts ?? 0}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">Stored privately in your account</p>
        </div>

        <div className="scm-surface border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-slate-400">Starred Contacts</p>
          {loading ? (
            <div className="mt-3 h-9 w-20 bg-white/10 rounded animate-pulse" />
          ) : (
            <p className="mt-2 text-3xl font-semibold tracking-tight text-white tabular-nums">
              {stats?.favouriteContacts ?? 0}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">Pinned for fast access</p>
        </div>

        <div className="scm-surface border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-slate-400">With Street Address</p>
          {loading ? (
            <div className="mt-3 h-9 w-20 bg-white/10 rounded animate-pulse" />
          ) : (
            <p className="mt-2 text-3xl font-semibold tracking-tight text-white tabular-nums">
              {stats?.withAddress ?? 0}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">Complete mailing details saved</p>
        </div>
      </div>

      {/* Recently Added Table */}
      <div className="scm-surface border border-white/10 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-white">Recently Added</h2>
          <button
            type="button"
            onClick={() => onNavigate('contacts')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View all contacts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="divide-y divide-white/10">
            {[0, 1, 2].map((i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <div className="h-9 w-9 rounded-full bg-white/10 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-40 bg-white/10 rounded animate-pulse" />
                  <div className="h-3 w-56 bg-white/10 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : !stats || stats.recentContacts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="text-base font-semibold text-white">No contacts yet</h3>
            <p className="mt-1.5 text-sm text-slate-400 max-w-sm mx-auto">
              Add your first contact with their name, email address, phone number, address, and notes.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('add')}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add First Contact</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black/30 text-xs font-medium text-slate-400 border-b border-white/10">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Phone</th>
                  <th className="px-6 py-3 text-right">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {stats.recentContacts.map((contact) => (
                  <tr
                    key={contact.id}
                    onClick={() => onSelectContact(contact)}
                    className="hover:bg-white/[0.04] cursor-pointer"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="h-8 w-8 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/25 text-xs font-semibold flex items-center justify-center shrink-0">
                          {getInitials(contact.name)}
                        </span>
                        <span className="font-medium text-white truncate max-w-[200px]">
                          {contact.name}
                        </span>
                        {contact.favourite && (
                          <Star
                            className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0"
                            aria-label="Starred contact"
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-300 truncate max-w-[240px]">
                      {contact.email}
                    </td>
                    <td className="px-6 py-3.5 text-slate-300 font-mono text-xs tabular-nums whitespace-nowrap">
                      {contact.phoneNumber}
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDate(contact.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Navigation Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('contacts')}
          className="text-left scm-surface border border-white/10 rounded-xl p-6 hover:border-blue-400/40 cursor-pointer"
        >
          <h3 className="text-base font-semibold text-white">Browse &amp; Search Directory</h3>
          <p className="mt-1.5 text-sm text-slate-400">
            Filter saved contacts by name or email, update phone details, or export a CSV backup.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('spring-source')}
          className="text-left scm-surface border border-white/10 rounded-xl p-6 hover:border-blue-400/40 cursor-pointer"
        >
          <h3 className="text-base font-semibold text-white">Explore Spring Boot Source</h3>
          <p className="mt-1.5 text-sm text-slate-400">
            Inspect the complete Java 17 com.scm Maven project, MySQL setup guide, and download ZIP.
          </p>
        </button>
      </div>
    </div>
  );
}
