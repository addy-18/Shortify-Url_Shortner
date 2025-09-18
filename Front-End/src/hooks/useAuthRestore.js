// src/hooks/useAuthRestore.js
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials, logout } from '../slices/authSlice';
import { refresh } from '../api/user.api';

/**
 * useAuthRestore - tries to restore session on mount if no access token present
 * returns { authResolved } => true when restore attempt finished (success or fail)
 */
export default function useAuthRestore() {
  const dispatch = useDispatch();
  const accessToken = useSelector((s) => s.auth?.accessToken);
  const [authResolved, setAuthResolved] = useState(false);

  useEffect(() => {
    let mounted = true;
    const restore = async () => {
      if (accessToken) {
        if (mounted) setAuthResolved(true);
        return;
      }
      try {
        console.log("F 1")
        const data = await refresh(); 
        console.log("first")// { accessToken, user? }
        if (data?.accessToken) {
          dispatch(setCredentials({ accessToken: data.accessToken, user: data.user ?? null }));
        } else {
          dispatch(logout());
        }
      } catch (err) {
        dispatch(logout());
      } finally {
        if (mounted) setAuthResolved(true);
      }
    };

    restore();
    return () => {
      mounted = false;
    };
  }, [accessToken, dispatch]);

  return { authResolved };
}
