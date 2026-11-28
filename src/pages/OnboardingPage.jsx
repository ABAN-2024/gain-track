import { useNavigate } from 'react-router-dom';
import { ProfileForm } from '../components/profile/ProfileForm.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

export function OnboardingPage() {
  const { saveProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSave = async (values) => {
    await saveProfile(values);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Set up your goal</h1>
            <p className="mt-1 text-sm text-slate-600">
              Tell GainTrack where you are starting from so your dashboard can track your progress.
            </p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            Sign out
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <ProfileForm submitLabel="Save and continue" onSubmit={handleSave} />
        </div>
      </div>
    </div>
  );
}
