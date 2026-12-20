import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  CodeXml,
  LayoutDashboard,
  Layers,
  Bookmark,
  UserCircle,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore, {
  selectIsAuthenticated,
} from "../store/authStore";

function Navbar() {
  const navigate = useNavigate();

  const user = useAuthStore(
    (state) => state.user
  );

  const logout = useAuthStore(
    (state) => state.logout
  );

  const isLoading = useAuthStore(
    (state) => state.isLoading
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  const isAuthenticated = useAuthStore(
    selectIsAuthenticated
  );

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg
     text-sm font-medium transition-colors ${
       isActive
         ? "bg-indigo-600 text-white"
         : "text-slate-300 hover:bg-slate-700 hover:text-white"
     }`;

  const handleLogout = async () => {
    const success = await logout();

    if (success) {
      toast.success("Logged out successfully.");
    } else {
      toast.error(
        "Signed out locally. Server logout could not be confirmed."
      );
    }

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <nav className="bg-slate-800 border-b border-slate-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <Link
          to={
            isAuthenticated
              ? "/dashboard"
              : "/"
          }
          className="flex items-center gap-2 text-indigo-400"
        >
          <CodeXml size={28} />

          <span className="text-2xl font-bold">
            DevVault
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isInitializing ? (
            <LoaderCircle
              size={22}
              className="animate-spin text-indigo-400"
            />
          ) : isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                className={navLinkClass}
              >
                <LayoutDashboard size={17} />

                Dashboard
              </NavLink>

              <NavLink
                to="/workspaces"
                className={navLinkClass}
              >
                <Layers size={17} />

                Workspaces
              </NavLink>

              <NavLink
                to="/bookmarks"
                className={navLinkClass}
              >
                <Bookmark size={17} />

                Bookmarks
              </NavLink>

              <NavLink
                to="/profile"
                className={navLinkClass}
              >
                <UserCircle size={18} />

                {user?.username || "Profile"}
              </NavLink>

              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50"
              >
                <LogOut size={17} />

                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/"
                end
                className={navLinkClass}
              >
                Home
              </NavLink>

              <NavLink
                to="/login"
                className={navLinkClass}
              >
                Login
              </NavLink>

              <NavLink
                to="/register"
                className={navLinkClass}
              >
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;