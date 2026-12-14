import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingState } from '../ui/Common';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { adminUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="editorial-container py-20">
        <LoadingState message="Memverifikasi sesi pengurus..." />
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}