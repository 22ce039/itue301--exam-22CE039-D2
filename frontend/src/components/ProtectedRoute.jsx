
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRole }) => {

  const { token, role } = useAuth();

  // Redirect users without a token to Login
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Check user role
  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
