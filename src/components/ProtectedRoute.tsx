import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'customer' | 'owner' | 'admin';
  fallbackPath?: string;
}

export const ProtectedRoute = ({ 
  children, 
  requiredRole, 
  fallbackPath = '/auth/customer' 
}: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/customer" replace />;
  }

  // Check if user has a role
  if (!user.role) {
    console.error('User missing role:', user);
    return <Navigate to="/auth/customer" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    // Redirect to appropriate auth page based on required role
    const redirectPath = requiredRole === 'owner' ? '/auth/owner' : '/auth/customer';
    console.log(`Access denied: User role ${user.role} != required ${requiredRole}, redirecting to ${redirectPath}`);
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};

// Customer-only route
export const CustomerRoute = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute requiredRole="customer" fallbackPath="/auth/customer">
    {children}
  </ProtectedRoute>
);

// Owner-only route
export const OwnerRoute = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute requiredRole="owner" fallbackPath="/auth/owner">
    {children}
  </ProtectedRoute>
);

// Admin-only route
export const AdminRoute = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute requiredRole="admin" fallbackPath="/auth/customer">
    {children}
  </ProtectedRoute>
);
