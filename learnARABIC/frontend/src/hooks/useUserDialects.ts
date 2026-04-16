import { useCallback, useEffect, useState } from 'react';
import { apiEndpoints } from '../config/apiEndpoints';
import { UserDialect } from '../types/dialect';

interface UseUserDialectsResult {
  userDialects: UserDialect[];
  selectedDialect: UserDialect | null;
  setSelectedDialect: (d: UserDialect | null) => void;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

/**
 * Fetches the current user's enrolled dialects (UserDialect records).
 * Automatically selects the only dialect when the student has exactly one enrolled.
 *
 * Usage:
 *   const { userDialects, selectedDialect, setSelectedDialect } = useUserDialects();
 */
export function useUserDialects(): UseUserDialectsResult {
  const [userDialects, setUserDialects] = useState<UserDialect[]>([]);
  const [selectedDialect, setSelectedDialect] = useState<UserDialect | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDialects = useCallback(async () => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem('access_token');
    try {
      const res = await fetch(apiEndpoints.tutoring.myDialects, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load dialects');
      const data = await res.json();
      const list: UserDialect[] = Array.isArray(data) ? data : (data.results ?? []);
      setUserDialects(list);
      // Auto-select when the student has exactly one enrolled dialect
      if (list.length === 1) setSelectedDialect(list[0]);
    } catch {
      setError('Could not load your dialects. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDialects();
  }, [fetchDialects]);

  return {
    userDialects,
    selectedDialect,
    setSelectedDialect,
    loading,
    error,
    refresh: fetchDialects,
  };
}
