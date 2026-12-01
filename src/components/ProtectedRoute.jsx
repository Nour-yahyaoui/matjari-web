import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Icon from "./UI/Icon";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-paper">
        <Icon name="spinner" size={28} className="animate-spin text-accent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
