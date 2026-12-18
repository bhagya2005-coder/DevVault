import { Navigate, Outlet } from "react-router-dom";

import useAuthStore, {
  selectIsAuthenticated,
} from "../store/authStore";

import LoadingScreen from "../components/LoadingScreen";

function GuestRoute() {
  const isAuthenticated = useAuthStore(
    selectIsAuthenticated
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  if (isInitializing) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default GuestRoute;