import { useEffect, useState } from 'react';

const CONFIG_URL = '/config.json';

export function useConfig() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function loadConfig() {
      try {
        setLoading(true);
        const response = await fetch(`${CONFIG_URL}?t=${Date.now()}`, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`無法載入設定檔：${response.status}`);
        }

        const json = await response.json();
        if (isMounted) {
          setConfig(json);
        }
      } catch (err) {
        if (isMounted && err.name !== 'AbortError') {
          setError(err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadConfig();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  return { config, loading, error };
}
