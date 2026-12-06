import {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useQueryClient} from '@tanstack/react-query';
import {session, setUnauthorizedHandler} from '../api/client';
import {useToast} from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
  // Initialised from localStorage so the session survives a page refresh.
  const [auth, setAuth] = useState(() => ({token: session.token(), user: session.user()}));
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const notify = useToast();

  const login = useCallback((token, user) => {
    session.save(token, user);
    setAuth({token, user});
  }, []);

  const logout = useCallback((message) => {
    session.clear();
    setAuth({token: null, user: null});
    queryClient.clear();
    navigate('/login', {replace: true});
    if (message) notify(message, 'info');
  }, [navigate, queryClient, notify]);

  useEffect(() => {
    setUnauthorizedHandler(() => logout('Your session has expired. Please log in again.'));
  }, [logout]);

  const value = useMemo(() => ({...auth, isAuthenticated: Boolean(auth.token), login, logout}), [auth, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
