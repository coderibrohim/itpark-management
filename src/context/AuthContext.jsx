import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { AuthContext } from "./auth";

const normalizeRole = (role) =>
  typeof role === "string" ? role.trim().toLowerCase() : "";

export function AuthProvider({ children }) {
  const [state, setState] = useState({
    authResolved: false, // Firebase Auth birinchi marta javob berdimi
    user: null,
    profileReady: false, // users/{uid} hujjati birinchi marta keldimi
    profile: null,
    error: "",
  });

  useEffect(() => {
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!user) {
        setState({
          authResolved: true,
          user: null,
          profileReady: true,
          profile: null,
          error: "",
        });
        return;
      }

      setState({
        authResolved: true,
        user,
        profileReady: false,
        profile: null,
        error: "",
      });

      // onSnapshot: ro'yxatdan o'tish paytida users hujjati keyinroq yaratilsa ham
      // avtomatik yangilanadi (getDoc bilan "hujjat topilmadi" xatosi chiqardi)
      unsubProfile = onSnapshot(
        doc(db, "users", user.uid),
        (snap) => {
          setState((prev) => ({
            ...prev,
            profileReady: true,
            profile: snap.exists() ? snap.data() : null,
            error: "",
          }));
        },
        (err) => {
          console.error("Profilni o'qishda xatolik:", err);
          setState((prev) => ({
            ...prev,
            profileReady: true,
            profile: null,
            error: err.message,
          }));
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const value = useMemo(
    () => ({
      user: state.user,
      profile: state.profile,
      role: normalizeRole(state.profile?.role),
      error: state.error,
      initializing: !state.authResolved,
      loading: !state.authResolved || (!!state.user && !state.profileReady),
      logout: () => signOut(auth),
    }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
