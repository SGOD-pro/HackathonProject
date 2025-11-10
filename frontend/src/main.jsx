import React from "react";
import ReactDOM from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import "./index.css";

import { AuthProvider, useAuth } from "./contexts/AuthContext.jsx";
import { DashboardProvider } from "./contexts/DashboardContext.jsx";
import LoginPage from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Attendance from "./pages/Attendance.jsx";
import Curriculum from "./pages/Curriculum.jsx";
import AIAssistant from "./pages/AIAssistant.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

function AppRouter() {
  const { isAuthenticated } = useAuth();

  const router = createBrowserRouter([
    {
      path: "/login",
      element: isAuthenticated ? (
        <Navigate to="/dashboard" replace />
      ) : (
        <LoginPage />
      ),
    },
    {
      path: "/",
      element: (
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Navigate to="/dashboard" replace /> },
        { path: "dashboard", element: <Dashboard /> },
        {
          path: "attendance",
          element: (
            <ProtectedRoute allowedRoles={["teacher", "admin"]}>
              <Attendance />
            </ProtectedRoute>
          ),
        },
        {
          path: "curriculum",
          element: (
            <ProtectedRoute allowedRoles={["teacher", "admin"]}>
              <Curriculum />
            </ProtectedRoute>
          ),
        },
        { path: "ai-assistant", element: <AIAssistant /> },
        {
          path: "admin",
          element: (
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          ),
        },
      ],
    },
    { path: "*", element: <Navigate to="/dashboard" replace /> },
  ]);

  return <RouterProvider router={router} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <DashboardProvider>
        <AppRouter />
      </DashboardProvider>
    </AuthProvider>
  </React.StrictMode>
);
