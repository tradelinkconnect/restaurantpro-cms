import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen bg-zinc-950 text-amber-400 grid place-items-center"><LoaderCircle className="w-10 h-10 animate-spin" /></div>;
  }
  if (!isAuthenticated) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  if (!isAdmin) return <Navigate to="/admin/unauthorized" replace />;
  return <Outlet />;
}
