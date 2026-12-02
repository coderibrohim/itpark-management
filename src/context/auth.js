import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export const VALID_ROLES = ["admin", "teacher", "student"];

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth faqat AuthProvider ichida ishlaydi");
  return ctx;
};
