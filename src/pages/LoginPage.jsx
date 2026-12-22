import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Login from "../component/Login";
import { apiRequest } from "../lib/api";
import { isAdminUser } from "../lib/auth";

const LoginPage = () => {
  const [redirectTo, setRedirectTo] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/user/current")
      .then(({ data }) => {
        const isAdmin = isAdminUser(data.user);
        if (active) setRedirectTo(isAdmin ? "/admin/panel" : "/userdetail");
      })
      .catch(() => {
        if (active) setRedirectTo("");
      });

    return () => {
      active = false;
    };
  }, []);

  if (redirectTo === null) return <p className="loading-state" role="status">Checking your session…</p>;
  if (redirectTo) return <Navigate to={redirectTo} replace />;
  return <Login />;
};

export default LoginPage;
