import { useState } from 'react';
import { ArrowLeft, Pencil, Trash2, Star, Mail, Phone, MapPin } from 'lucide-react';
import type { Contact } from '../types';

interface ContactDetailViewProps {
  contact: Contact;
  onBack: () => void;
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

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ContactDetailView({
  contact,
  onBack,
  onEdit,
  onToggleFavourite,
  onDeleteConfirm,
}: ContactDetailViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      await onDeleteConfirm(contact.id);
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Contacts</span>
      </button>

      <div className="scm-surface border border-white/10 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <span className="h-14 w-14 rounded-full bg-blue-600/25 border border-blue-400/35 text-blue-100 text-lg font-semibold flex items-center justify-center shrink-0 font-display">
              {getInitials(contact.name)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-white truncate">
                  {contact.name}
                </h1>
                {contact.favourite && (
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" aria-label="Starred" />
                )}
              </div>
              <p className="mt-1 text-sm text-slate-400 truncate">{contact.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavourite(contact)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] cursor-pointer"
            >
              <Star
                className={`w-4 h-4 ${
                  contact.favourite ? 'text-amber-400 fill-amber-400' : 'text-slate-400'
                }`}
              />
              <span>{contact.favourite ? 'Starred' : 'Star'}</span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(contact)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/35 px-3.5 py-2 text-sm font-semibold text-red-400 hover:bg-red-950/65 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-white/10 pt-6 text-sm">
          <div>
            <dt className="flex items-center gap-1.5 text-slate-400">
              <Mail className="w-3.5 h-3.5" />
              <span>Email Address</span>
            </dt>
            <dd className="mt-1.5 font-medium text-white break-all">
              <a href={`mailto:${contact.email}`} className="hover:text-blue-400">
                {contact.email}
              </a>
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-slate-400">
              <Phone className="w-3.5 h-3.5" />
              <span>Phone Number</span>
            </dt>
            <dd className="mt-1.5 font-mono text-white tabular-nums">
              <a href={`tel:${contact.phoneNumber}`} className="hover:text-blue-400">
                {contact.phoneNumber}
              </a>
            </dd>
          </div>

          <div className="sm:col-span-2">
            <dt className="flex items-center gap-1.5 text-slate-400">
              <MapPin className="w-3.5 h-3.5" />
              <span>Address</span>
            </dt>
            <dd className="mt-1.5 text-white">
              {contact.address || 'No street address saved.'}
            </dd>
          </div>

          <div className="sm:col-span-2">
            <dt className="text-slate-400">Description / Notes</dt>
            <dd className="mt-1.5 text-slate-300 leading-relaxed whitespace-pre-line">
              {contact.description || 'No description or notes recorded for this contact.'}
            </dd>
          </div>
        </dl>

        <div className="mt-8 border-t border-white/10 pt-5 flex flex-wrap items-center gap-3 text-xs text-slate-400 tabular-nums">
          <span>Added {formatDateTime(contact.createdAt)}</span>
          <span aria-hidden="true">·</span>
          <span>Last updated {formatDateTime(contact.updatedAt)}</span>
        </div>
      </div>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4"
        >
          <div className="w-full max-w-md bg-[#0f1624] border border-white/15 rounded-xl p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-white">Delete contact?</h2>
            <p className="mt-2 text-sm text-slate-300">
              Permanently remove <strong className="font-semibold text-white">{contact.name}</strong> from your saved contacts?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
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
