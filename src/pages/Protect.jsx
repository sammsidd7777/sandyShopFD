import { Navigate, Outlet } from "react-router-dom";
import { useGetCurrentUserQuery } from "../store/adminApi";
import { isAdminUser } from "../lib/auth";

// Client-side convenience only. The backend enforces admin access on every admin API.
export default function Protect() {
  const { data: user, isLoading, error } = useGetCurrentUserQuery();
  if (isLoading) return <p className="loading-state" role="status">Checking access…</p>;
  if (error) return <Navigate to="/login" replace />;
  if (!isAdminUser(user)) return <h1>You do not have access to this page</h1>;
  return <Outlet />;
}
