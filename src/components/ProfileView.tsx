import { useState, type FormEvent } from 'react';
import { updateProfile } from '../api';
import type { User } from '../types';

interface ProfileViewProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onNotify: (message: string) => void;
}

export function ProfileView({ user, onUserUpdated, onNotify }: ProfileViewProps) {
  const [name, setName] = useState(user.name);
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber);
  const [about, setAbout] = useState(user.about);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const result = await updateProfile({
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        about: about.trim(),
      });
      onUserUpdated(result.user);
      onNotify('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-white">Account Profile</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Update your personal details displayed in your workspace.
        </p>
      </div>

      <div className="scm-surface border border-white/10 rounded-xl p-6 sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-500/30 bg-red-950/50 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-slate-200 mb-1.5">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
              className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-200 mb-1.5">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-200 mb-1.5">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 555 204 8810"
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white font-mono placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div>
            <label htmlFor="profile-about" className="block text-sm font-medium text-slate-200 mb-1.5">
              About
            </label>
            <textarea
              id="profile-about"
              rows={3}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Role, team, or short note"
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-4 border-t border-white/10">
            <span className="text-xs text-slate-400 tabular-nums">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
