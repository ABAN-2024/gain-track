import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from './AuthContext.jsx';

const WeightLogsContext = createContext(null);

export function WeightLogsProvider({ children }) {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = useCallback(async () => {
    if (!supabase || !user) {
      setLogs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('weight_logs')
      .select('*')
      .order('recorded_at', { ascending: false });

    setLoading(false);

    if (fetchError) {
      setError(fetchError.message);
      return;
    }

    setLogs(data || []);
  }, [user]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const addLog = async ({ weight_kg, recorded_at, notes }) => {
    if (!supabase || !user) throw new Error('You must be signed in.');

    const { data, error: insertError } = await supabase
      .from('weight_logs')
      .insert({
        user_id: user.id,
        weight_kg,
        recorded_at,
        notes,
      })
      .select()
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return { conflict: true, existingDate: recorded_at };
      }
      throw insertError;
    }

    setLogs((prev) => [data, ...prev]);
    return { conflict: false, data };
  };

  const upsertLogByDate = async ({ weight_kg, recorded_at, notes }) => {
    if (!supabase || !user) throw new Error('You must be signed in.');

    const { data, error: upsertError } = await supabase
      .from('weight_logs')
      .upsert(
        {
          user_id: user.id,
          weight_kg,
          recorded_at,
          notes,
        },
        { onConflict: 'user_id,recorded_at' }
      )
      .select()
      .single();

    if (upsertError) throw upsertError;

    setLogs((prev) => {
      const filtered = prev.filter((item) => item.id !== data.id && item.recorded_at !== data.recorded_at);
      return [data, ...filtered];
    });

    return data;
  };

  const updateLog = async (id, { weight_kg, recorded_at, notes }) => {
    if (!supabase || !user) throw new Error('You must be signed in.');

    const { data, error: updateError } = await supabase
      .from('weight_logs')
      .update({
        weight_kg,
        recorded_at,
        notes,
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      if (updateError.code === '23505') {
        return { conflict: true, existingDate: recorded_at };
      }
      throw updateError;
    }

    setLogs((prev) => prev.map((item) => (item.id === id ? data : item)));
    return { conflict: false, data };
  };

  const deleteLog = async (id) => {
    if (!supabase || !user) throw new Error('You must be signed in.');

    const { error: deleteError } = await supabase
      .from('weight_logs')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <WeightLogsContext.Provider
      value={{
        logs,
        loading,
        error,
        fetchLogs,
        addLog,
        upsertLogByDate,
        updateLog,
        deleteLog,
      }}
    >
      {children}
    </WeightLogsContext.Provider>
  );
}

export function useWeightLogsContext() {
  const ctx = useContext(WeightLogsContext);
  if (!ctx) {
    throw new Error('useWeightLogs must be used within a WeightLogsProvider');
  }
  return ctx;
}
