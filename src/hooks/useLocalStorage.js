import { useCallback, useState } from 'react';

function canUseLocalStorage() {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function mergeDefaults(defaultValue, storedValue) {
  if (
    defaultValue &&
    storedValue &&
    typeof defaultValue === 'object' &&
    typeof storedValue === 'object' &&
    !Array.isArray(defaultValue) &&
    !Array.isArray(storedValue)
  ) {
    return { ...defaultValue, ...storedValue };
  }

  return storedValue ?? defaultValue;
}

export function useLocalStorage(key, defaultValue) {
  const [value, setValueState] = useState(() => {
    if (!canUseLocalStorage()) return defaultValue;

    try {
      const raw = localStorage.getItem(key);
      return raw ? mergeDefaults(defaultValue, JSON.parse(raw)) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setValue = useCallback(
    (nextValue) => {
      setValueState((previousValue) => {
        const resolvedValue =
          typeof nextValue === 'function'
            ? nextValue(previousValue)
            : nextValue;

        if (canUseLocalStorage()) {
          try {
            localStorage.setItem(key, JSON.stringify(resolvedValue));
          } catch {
            // The app should keep working if storage is blocked.
          }
        }

        return resolvedValue;
      });
    },
    [key],
  );

  return [value, setValue];
}
