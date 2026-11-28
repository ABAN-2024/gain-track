import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { WeightForm } from '../components/weights/WeightForm.jsx';
import { useWeightLogs } from '../hooks/useWeightLogs.js';

export function LogWeightPage() {
  const { addLog, upsertLogByDate } = useWeightLogs();
  const navigate = useNavigate();
  const [savedMessage, setSavedMessage] = useState('');

  const handleSubmit = async (values) => {
    const result = await addLog(values);
    if (result?.conflict) {
      return result;
    }
    setSavedMessage(`Saved ${values.weight_kg.toFixed(1)} kg.`);
    navigate('/', { replace: true });
    return result;
  };

  const handleOverwriteDuplicate = async (values) => {
    await upsertLogByDate(values);
    navigate('/', { replace: true });
  };

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Log weight</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Record today&apos;s weigh-in or add a past measurement.
          </p>
        </div>
        <Link to="/" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          Back
        </Link>
      </div>

      {savedMessage && <Alert variant="success">{savedMessage}</Alert>}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <WeightForm
          submitLabel="Save entry"
          onSubmit={handleSubmit}
          onOverwriteDuplicate={handleOverwriteDuplicate}
          onCancel={() => navigate('/')}
        />
      </div>
    </div>
  );
}
