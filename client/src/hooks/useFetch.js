import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client.js';

// GETs `url` with `params`; re-runs when they change. Returns { data, loading, error, reload }.
export default function useFetch(url, params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const key = JSON.stringify(params || {});

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(url, { params: JSON.parse(key), signal });
      setData(res.data.data);
    } catch (err) {
      if (err.code !== 'ERR_CANCELED') setError(getErrorMessage(err, 'Failed to load data'));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [url, key]);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  return { data, loading, error, reload: () => load() };
}
