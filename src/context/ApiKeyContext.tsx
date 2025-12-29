'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ApiKeyContextValue {
  apiKey: string | null;
  setApiKey: (key: string) => void;
  clearApiKey: () => void;
  isValidated: boolean;
  setIsValidated: (validated: boolean) => void;
}

const ApiKeyContext = createContext<ApiKeyContextValue | undefined>(undefined);

const STORAGE_KEY = 'gemini-api-key';

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [isValidated, setIsValidated] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      setApiKeyState(stored);
      setIsValidated(true);
    }
    setIsHydrated(true);
  }, []);

  const setApiKey = (key: string) => {
    sessionStorage.setItem(STORAGE_KEY, key);
    setApiKeyState(key);
  };

  const clearApiKey = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setApiKeyState(null);
    setIsValidated(false);
  };

  if (!isHydrated) {
    return null;
  }

  return (
    <ApiKeyContext.Provider value={{ apiKey, setApiKey, clearApiKey, isValidated, setIsValidated }}>
      {children}
    </ApiKeyContext.Provider>
  );
}

export function useApiKey() {
  const context = useContext(ApiKeyContext);
  if (context === undefined) {
    throw new Error('useApiKey must be used within an ApiKeyProvider');
  }
  return context;
}
