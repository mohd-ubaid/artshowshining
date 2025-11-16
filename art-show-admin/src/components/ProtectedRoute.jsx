import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useUser } from "../auth/UserContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user } = useUser();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
