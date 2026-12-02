import { Link, Navigate, Outlet } from "react-router-dom";
import { useAuth, VALID_ROLES } from "../context/auth";

function Message({ tone = "red", title, children, showLogout, onLogout }) {
  const colors =
    tone === "yellow"
      ? "bg-yellow-100 text-yellow-800"
      : "bg-red-100 text-red-700";

  return (
    <div className={`m-10 rounded-lg p-6 ${colors}`}>
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-2">{children}</div>
      {showLogout && (
        <button
          onClick={onLogout}
          className="mt-4 rounded-lg bg-white px-4 py-2 font-medium text-gray-800 shadow-sm hover:bg-gray-50"
        >
          Chiqish
        </button>
      )}
    </div>
  );
}

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, profile, role, error, loading, logout } = useAuth();

  if (loading) {
    return <div className="p-10 text-center text-gray-500">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (error) {
    return (
      <Message title="Xatolik yuz berdi" showLogout onLogout={logout}>
        <p>{error}</p>
        <p className="mt-2 text-sm">
          Firestore Rules ichida <code>users</code> kolleksiyasini o'qishga
          ruxsat borligini tekshiring.
        </p>
      </Message>
    );
  }

  if (!profile) {
    return (
      <Message title="Profil topilmadi" showLogout onLogout={logout}>
        <p>
          <code>users/{user.uid}</code> hujjati Firestore'da mavjud emas.
        </p>
      </Message>
    );
  }

  if (!VALID_ROLES.includes(role)) {
    return (
      <Message title="Rol noto'g'ri" showLogout onLogout={logout}>
        <p>
          Firestore'dagi <code>role</code> qiymati: "{String(profile.role)}".
          U <b>admin</b>, <b>teacher</b> yoki <b>student</b> bo'lishi kerak.
        </p>
      </Message>
    );
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <Message tone="yellow" title="Ruxsat yo'q">
        <p>Sizda bu sahifani ko'rish huquqi yo'q.</p>
        <Link to="/dashboard" className="mt-2 inline-block underline">
          Dashboardga qaytish
        </Link>
      </Message>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
