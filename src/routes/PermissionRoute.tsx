import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import type { StaffPermission } from "../types/staff";

export default function PermissionRoute({ permission }:{ permission:StaffPermission }) {
  const { hasPermission }=useAuth();
  return hasPermission(permission)?<Outlet/>:<Navigate to="/admin/unauthorized" replace/>;
}
