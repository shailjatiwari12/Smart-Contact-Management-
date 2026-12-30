import { useState } from 'react';
import { Search, Plus, Star, Download, Pencil, Trash2, Eye, X } from 'lucide-react';
import type { Contact } from '../types';

interface ContactsViewProps {
  contacts: Contact[];
  loading: boolean;
  searchQuery: string;
  searchField: 'all' | 'name' | 'email';
  sortBy: string;
  favouriteOnly: boolean;
  onSearchQueryChange: (value: string) => void;
  onSearchFieldChange: (value: 'all' | 'name' | 'email') => void;
  onSortChange: (value: string) => void;
  onFavouriteOnlyChange: (value: boolean) => void;
  onAddNew: () => void;
  onView: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onToggleFavourite: (contact: Contact) => void;
  onDeleteConfirm: (contactId: string) => Promise<void>;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function csvEscape(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function ContactsView({
  contacts,
  loading,
  searchQuery,
  searchField,
  sortBy,
  favouriteOnly,
  onSearchQueryChange,
  onSearchFieldChange,
  onSortChange,
  onFavouriteOnlyChange,
  onAddNew,
  onView,
  onEdit,
  onToggleFavourite,
  onDeleteConfirm,
}: ContactsViewProps) {
  const [pendingDelete, setPendingDelete] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState(false);

  function handleExportCsv() {
    if (contacts.length === 0) return;
    const header = ['Name', 'Email', 'Phone Number', 'Address', 'Description', 'Starred'];
    const rows = contacts.map((c) => [
      csvEscape(c.name),
      csvEscape(c.email),
      csvEscape(c.phoneNumber),
      csvEscape(c.address || ''),
      csvEscape(c.description || ''),
      c.favourite ? 'Yes' : 'No',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'smart-contacts.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await onDeleteConfirm(pendingDelete.id);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Contacts</h1>
          <p className="mt-1.5 text-sm text-slate-400 tabular-nums">
            {contacts.length} {contacts.length === 1 ? 'contact' : 'contacts'} displayed
            {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {contacts.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Contact</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder={
              searchField === 'name'
                ? 'Search by contact name...'
                : searchField === 'email'
                  ? 'Search by email address...'
                  : 'Search by name or email...'
            }
            className="w-full rounded-lg border border-white/15 bg-[#0b101b] pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Search field"
            value={searchField}
            onChange={(e) => onSearchFieldChange(e.target.value as 'all' | 'name' | 'email')}
            className="rounded-lg border border-white/15 bg-[#0b101b] px-3 py-2.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">Name or Email</option>
            <option value="name">Name Only</option>
            <option value="email">Email Only</option>
          </select>

          <select
            aria-label="Sort contacts"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-lg border border-white/15 bg-[#0b101b] px-3 py-2.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="name_asc">Name (A–Z)</option>
            <option value="name_desc">Name (Z–A)</option>
            <option value="email_asc">Email (A–Z)</option>
            <option value="newest">Newest First</option>
            <option value="updated">Recently Updated</option>
          </select>

          <div className="inline-flex items-center p-1 bg-black/40 border border-white/10 rounded-lg">
            <button
              type="button"
              onClick={() => onFavouriteOnlyChange(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                !favouriteOnly ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => onFavouriteOnlyChange(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                favouriteOnly ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Starred
            </button>
          </div>
        </div>
      </div>

      {/* Contacts Table */}
      <div className="scm-surface border border-white/10 rounded-xl overflow-hidden">
        {loading ? (
          <div className="divide-y divide-white/10">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <div className="h-9 w-9 rounded-full bg-white/10 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-44 bg-white/10 rounded animate-pulse" />
                  <div className="h-3 w-64 bg-white/10 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : contacts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="text-base font-semibold text-white">
              {searchQuery.trim() || favouriteOnly
                ? 'No matching contacts found'
                : 'No contacts saved yet'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-400 max-w-sm mx-auto">
              {searchQuery.trim() || favouriteOnly
                ? 'Try adjusting your search query or switching back to all contacts.'
                : 'Start building your directory by saving your first contact.'}
            </p>
            {searchQuery.trim() || favouriteOnly ? (
              <button
                type="button"
                onClick={() => {
                  onSearchQueryChange('');
                  onFavouriteOnlyChange(false);
                }}
                className="mt-5 rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] cursor-pointer"
              >
                Reset Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onAddNew}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Contact</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black/30 text-xs font-medium text-slate-400 border-b border-white/10">
                <tr>
                  <th className="px-5 py-3 w-12">
                    <span className="sr-only">Star</span>
                  </th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3 hidden xl:table-cell">Address</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {contacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-white/[0.04]">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onToggleFavourite(contact)}
                        aria-label={contact.favourite ? `Unstar ${contact.name}` : `Star ${contact.name}`}
                        className="p-1.5 rounded-md hover:bg-white/10 cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            contact.favourite ? 'text-amber-400 fill-amber-400' : 'text-slate-600 hover:text-slate-400'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onView(contact)}
                        className="flex items-center gap-3 text-left group cursor-pointer"
                      >
                        <span className="h-8 w-8 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/25 text-xs font-semibold flex items-center justify-center shrink-0">
                          {getInitials(contact.name)}
                        </span>
                        <span className="font-medium text-white group-hover:text-blue-400 truncate max-w-[180px]">
                          {contact.name}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-slate-300 truncate max-w-[220px]">
                      {contact.email}
                    </td>
                    <td className="px-4 py-3 text-slate-300 font-mono text-xs tabular-nums whitespace-nowrap">
                      {contact.phoneNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-400 hidden xl:table-cell truncate max-w-[220px]">
                      {contact.address || '—'}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onView(contact)}
                          aria-label={`View ${contact.name}`}
                          className="p-2 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(contact)}
                          aria-label={`Edit ${contact.name}`}
                          className="p-2 rounded-md text-slate-400 hover:text-blue-400 hover:bg-blue-500/15 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(contact)}
                          aria-label={`Delete ${contact.name}`}
                          className="p-2 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/15 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4"
        >
          <div className="w-full max-w-md bg-[#0f1624] border border-white/15 rounded-xl p-6 shadow-2xl">
            <h2 id="delete-dialog-title" className="text-lg font-semibold text-white">
              Delete contact?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              This will permanently remove <strong className="font-semibold text-white">{pendingDelete.name}</strong> from your directory. This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Contact'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
