import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Contact, ContactInput } from '../types';

interface ContactFormViewProps {
  mode: 'add' | 'edit';
  initialContact?: Contact | null;
  onSave: (payload: ContactInput) => Promise<void>;
  onCancel: () => void;
}

export function ContactFormView({
  mode,
  initialContact,
  onSave,
  onCancel,
}: ContactFormViewProps) {
  const [name, setName] = useState(initialContact?.name ?? '');
  const [email, setEmail] = useState(initialContact?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState(initialContact?.phoneNumber ?? '');
  const [address, setAddress] = useState(initialContact?.address ?? '');
  const [description, setDescription] = useState(initialContact?.description ?? '');
  const [favourite, setFavourite] = useState(initialContact?.favourite ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!/^[+0-9()\-\s]{7,25}$/.test(phoneNumber.trim())) {
      next.phoneNumber = 'Enter a valid phone number (7–25 digits or symbols).';
    }
    if (address.trim().length > 255) {
      next.address = 'Address cannot exceed 255 characters.';
    }
    if (description.trim().length > 1000) {
      next.description = 'Description cannot exceed 1000 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phoneNumber: phoneNumber.trim(),
        address: address.trim(),
        description: description.trim(),
        favourite,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save contact.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="scm-surface border border-white/10 rounded-xl p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {mode === 'add' ? 'Add New Contact' : 'Edit Contact'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {mode === 'add'
            ? 'Enter the contact details below to add them to your private directory.'
            : 'Update the details for this contact and save your changes.'}
        </p>

        {submitError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-500/30 bg-red-950/50 px-4 py-3 text-sm text-red-300"
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200 mb-1.5">
              Full Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="Marcus Holloway"
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
            {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="marcus@example.com"
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-200 mb-1.5">
                Phone Number
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  if (errors.phoneNumber) setErrors((prev) => ({ ...prev, phoneNumber: '' }));
                }}
                placeholder="+1 415 555 0194"
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 font-mono focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
              {errors.phoneNumber && (
                <p className="mt-1.5 text-xs text-red-400">{errors.phoneNumber}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="contact-address" className="block text-sm font-medium text-slate-200 mb-1.5">
              Address <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <input
              id="contact-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="742 Evergreen Ave, Suite 210, Seattle, WA"
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
            {errors.address && <p className="mt-1.5 text-xs text-red-400">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="contact-description" className="block text-sm font-medium text-slate-200 mb-1.5">
              Description / Notes <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <textarea
              id="contact-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Context, company, or how you met"
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-red-400">{errors.description}</p>
            )}
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={favourite}
              onChange={(e) => setFavourite(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-black/40 text-blue-600 focus:ring-blue-500"
            />
            <span>Mark as starred contact</span>
          </label>

          <div className="pt-3 flex items-center gap-3 border-t border-white/10">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : mode === 'add'
                  ? 'Save Contact'
                  : 'Update Contact'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.1] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
