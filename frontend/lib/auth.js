import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, setAuthToken, setUnauthorizedHandler } from "./api";

const STORAGE_KEY = "kisaan-ki-mandi.session";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: "loading", user: null, token: null });

  const persist = useCallback(async (token, user) => {
    setAuthToken(token);
    setState({ status: "signedIn", token, user });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    } catch (e) {
      // Storage can be unavailable (private mode); the session still works in memory.
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthToken(null);
    setState({ status: "signedOut", token: null, user: null });
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const saved = raw ? JSON.parse(raw) : null;
        if (saved?.token && saved?.user) {
          setAuthToken(saved.token);
          setState({ status: "signedIn", token: saved.token, user: saved.user });
          api
            .get("auth/me/")
            .then((res) => persist(saved.token, res.data))
            .catch(() => {});
          return;
        }
      } catch (e) {}
      setState({ status: "signedOut", token: null, user: null });
    })();
  }, [logout, persist]);

  const login = useCallback(
    async (id, password) => {
      const { data } = await api.post("auth/login/", { id: id.trim(), password });
      await persist(data.token, data.user);
      return data.user;
    },
    [persist]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await api.post("auth/register/", payload);
      await persist(data.token, data.user);
      return data.user;
    },
    [persist]
  );

  const updateProfile = useCallback(
    async (changes) => {
      const { data } = await api.patch("auth/me/", changes);
      await persist(state.token, data);
      return data;
    },
    [persist, state.token]
  );

  const value = useMemo(
    () => ({ ...state, login, register, logout, updateProfile }),
    [state, login, register, logout, updateProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
