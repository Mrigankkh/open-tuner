import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { ASYNC_STORAGE_KEY, Tuning } from '../constants/tunings';

export function useCustomTunings() {
  const [customTunings, setCustomTunings] = useState<Tuning[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(ASYNC_STORAGE_KEY)
      .then((raw) => {
        if (raw) setCustomTunings(JSON.parse(raw) as Tuning[]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const persist = useCallback(async (tunings: Tuning[]) => {
    await AsyncStorage.setItem(ASYNC_STORAGE_KEY, JSON.stringify(tunings));
  }, []);

  const saveTuning = useCallback(
    async (tuning: Tuning) => {
      setCustomTunings((prev) => {
        const idx = prev.findIndex((t) => t.id === tuning.id);
        const next = idx >= 0 ? prev.map((t) => (t.id === tuning.id ? tuning : t)) : [...prev, tuning];
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const deleteTuning = useCallback(
    async (id: string) => {
      setCustomTunings((prev) => {
        const next = prev.filter((t) => t.id !== id);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  return { customTunings, loading, saveTuning, deleteTuning };
}
