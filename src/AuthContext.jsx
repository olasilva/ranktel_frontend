import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authExpiredEvent, authRefreshTokenKey, authTokenKey, authUserKey, getMe, login, register } from './api.js';

const Ctx = createContext(null);
const storedUser = () => {
  try {
    if (!localStorage.getItem(authTokenKey)) {
      localStorage.removeItem(authUserKey);
      return null;
    }
    return JSON.parse(localStorage.getItem(authUserKey)) || null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);
  const [sessionReady, setSessionReady] = useState(() => !storedUser());
  const [sessionExpired, setSessionExpired] = useState(false);

  const clearSession = useCallback((expired = false) => {
    localStorage.removeItem(authTokenKey);
    localStorage.removeItem(authRefreshTokenKey);
    localStorage.removeItem(authUserKey);
    setUser(null);
    if (expired) setSessionExpired(true);
  }, []);

  const save = useCallback((result) => {
    localStorage.setItem(authTokenKey, result.token);
    if (result.refreshToken) localStorage.setItem(authRefreshTokenKey, result.refreshToken);
    else localStorage.removeItem(authRefreshTokenKey);
    localStorage.setItem(authUserKey, JSON.stringify(result.user));
    setSessionExpired(false);
    setSessionReady(true);
    setUser(result.user);
    return result.user;
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setSessionExpired(true);
      setSessionReady(true);
    };
    window.addEventListener(authExpiredEvent, onExpired);
    return () => window.removeEventListener(authExpiredEvent, onExpired);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(authTokenKey)) {
      setSessionReady(true);
      return undefined;
    }
    let active = true;
    getMe()
      .then((result) => {
        if (!active) return;
        if (result?.user) {
          localStorage.setItem(authUserKey, JSON.stringify(result.user));
          setUser(result.user);
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error?.status === 401) clearSession(true);
      })
      .finally(() => {
        if (active) setSessionReady(true);
      });
    return () => { active = false; };
  }, [clearSession]);

  const signIn = useCallback(async (credentials) => save(await login(credentials)), [save]);
  const signUp = useCallback(async (credentials) => save(await register(credentials)), [save]);
  const signOut = useCallback(() => clearSession(false), [clearSession]);
  const clearSessionExpired = useCallback(() => setSessionExpired(false), []);
  const refresh = useCallback(async () => {
    const result = await getMe();
    localStorage.setItem(authUserKey, JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }, []);
  const value = useMemo(() => ({
    user,
    sessionReady,
    sessionExpired,
    clearSessionExpired,
    signIn,
    signUp,
    signOut,
    refresh,
  }), [user, sessionReady, sessionExpired, clearSessionExpired, signIn, signUp, signOut, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
