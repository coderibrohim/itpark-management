import { NavLink } from "react-router-dom";
import { sidebarMenu } from "../constants/sidebarMenu";
import { useAuth } from "../context/auth";

function Sidebar() {
  const { role } = useAuth();
  const items = sidebarMenu.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-64 min-h-screen shrink-0 border-r border-gray-200 bg-white p-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              `mb-2 flex items-center gap-3 rounded-lg px-4 py-3 transition-all ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <Icon size={22} />
            <span>{item.title}</span>
          </NavLink>
        );
      })}
    </aside>
  );
}

export default Sidebar;
