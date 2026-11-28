import { useState } from 'react';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { ProfileForm } from '../components/profile/ProfileForm.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

export function SettingsPage() {
  const { user, profile, saveProfile, signOut } = useAuth();
  const [saved, setSaved] = useState(false);

  const handleSave = async (values) => {
    setSaved(false);
    await saveProfile(values);
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Update your baseline, target weight, or account session.
        </p>
      </div>

      {saved && <Alert variant="success">Profile settings saved.</Alert>}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Profile &amp; goal</h2>
        <ProfileForm
          initialValues={profile}
          submitLabel="Save changes"
          onSubmit={handleSave}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-medium text-slate-900">Account</p>
          <p className="text-xs text-slate-500">{user?.email}</p>
        </div>
        <Button variant="secondary" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
