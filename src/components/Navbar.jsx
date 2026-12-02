import { FiBell, FiLogOut } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";

function Navbar() {
  const navigate = useNavigate();
  const { profile, role, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <h1 className="text-2xl font-bold text-blue-600">IT Park Management</h1>

      <div className="flex items-center gap-5">
        <button className="text-2xl text-gray-600 transition hover:text-blue-600">
          <FiBell />
        </button>

        <div className="flex items-center gap-2">
          <FaUserCircle className="text-3xl text-gray-700" />

          <div className="flex flex-col">
            <span className="font-medium text-gray-800">
              {profile?.fullName || "Foydalanuvchi"}
            </span>

            <span className="text-xs capitalize text-gray-500">{role}</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-red-600 transition hover:bg-red-100"
        >
          <FiLogOut />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
