import { Navigate, Outlet } from "react-router-dom";

import useAuthStore, {
  selectIsAuthenticated,
} from "../store/authStore";

import LoadingScreen from "../components/LoadingScreen";

function ProtectedRoute() {
  const isAuthenticated = useAuthStore(
    selectIsAuthenticated
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  if (isInitializing) {
    return (
      <LoadingScreen message="Restoring your session..." />
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;