import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authTokenKey, getMe, login, refreshTokenKey, register, verifyEmailCode } from './api.js';

const Ctx = createContext(null);
const USER_KEY = 'ranktel-auth-user';
const storedUser = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)) || null; } catch { return null; } };
function isJwtExpired(token) {
  try {
    const part = String(token || '').split('.')[1];
    if (!part) return false;
    const payload = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now() + 10000;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);
  const [sessionReady, setSessionReady] = useState(true);

  const save = (result) => {
    localStorage.setItem(authTokenKey, result.token);
    if (result.refreshToken) localStorage.setItem(refreshTokenKey, result.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
    setSessionReady(true);
    return result.user;
  };

  const signOut = () => {
    localStorage.removeItem(authTokenKey);
    localStorage.removeItem(refreshTokenKey);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setSessionReady(true);
    };
    window.addEventListener('ranktel:auth-expired', onExpired);
    const token = localStorage.getItem(authTokenKey);
    if (!token) {
      return () => window.removeEventListener('ranktel:auth-expired', onExpired);
    }
    if (isJwtExpired(token) && !localStorage.getItem(refreshTokenKey)) {
      signOut();
      return () => window.removeEventListener('ranktel:auth-expired', onExpired);
    }
    getMe()
      .then((result) => {
        if (result?.user) {
          localStorage.setItem(USER_KEY, JSON.stringify(result.user));
          setUser(result.user);
        }
      })
      .catch(() => {
        // If refresh failed, ranktel:auth-expired already cleared the session.
      })
      .finally(() => setSessionReady(true));
    return () => window.removeEventListener('ranktel:auth-expired', onExpired);
  }, []);

  const signIn = async (credentials) => save(await login(credentials));
  const signUp = async (credentials) => save(await register(credentials));
  const signInWithEmailCode = async (payload) => save(await verifyEmailCode(payload));
  const refresh = async () => {
    const result = await getMe();
    if (result?.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(result.user));
      setUser(result.user);
    }
    return result.user;
  };
  const value = useMemo(() => ({ user, sessionReady, signIn, signUp, signInWithEmailCode, signOut, refresh }), [user, sessionReady]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
