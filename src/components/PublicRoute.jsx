import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth";

// Login / Register: tizimga kirgan foydalanuvchi bu sahifalarni ko'rmaydi
const PublicRoute = () => {
  const { initializing, user, profile } = useAuth();

  if (initializing) {
    return <div className="p-10 text-center text-gray-500">Loading...</div>;
  }

  if (user && profile) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
