import { createBrowserRouter, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Students from "../Students/Students";
import Teachers from "../pages/Teachers";
import Groups from "../pages/Groups";
import Attendance from "../pages/Attendance";

import ProtectedRoute from "../components/ProtectedRoute";
import PublicRoute from "../components/PublicRoute";

const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },
  {
    // Avval tekshiruv, keyin layout: login qilmagan odam Navbar/Sidebar'ni ko'rmaydi
    element: <ProtectedRoute allowedRoles={["admin", "teacher", "student"]} />,
    children: [
      {
        path: "/",
        element: <MainLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: "dashboard", element: <Dashboard /> },
          {
            element: <ProtectedRoute allowedRoles={["admin", "teacher"]} />,
            children: [
              { path: "students", element: <Students /> },
              { path: "groups", element: <Groups /> },
              { path: "attendance", element: <Attendance /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["admin"]} />,
            children: [{ path: "teachers", element: <Teachers /> }],
          },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/dashboard" replace /> },
]);

export default router;
