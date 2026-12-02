import { MdDashboard, MdPeople, MdGroups, MdChecklist } from "react-icons/md";
import { FaChalkboardTeacher } from "react-icons/fa";

export const sidebarMenu = [
  {
    id: 1,
    title: "Dashboard",
    path: "/dashboard",
    icon: MdDashboard,
    roles: ["admin", "teacher", "student"],
  },
  {
    id: 2,
    title: "Students",
    path: "/students",
    icon: MdPeople,
    roles: ["admin", "teacher"],
  },
  {
    id: 3,
    title: "Teachers",
    path: "/teachers",
    icon: FaChalkboardTeacher,
    roles: ["admin"],
  },
  {
    id: 4,
    title: "Groups",
    path: "/groups",
    icon: MdGroups,
    roles: ["admin", "teacher"],
  },
  {
    id: 5,
    title: "Attendance",
    path: "/attendance",
    icon: MdChecklist,
    roles: ["admin", "teacher"],
  },
];
