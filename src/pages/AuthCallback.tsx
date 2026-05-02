import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Logo } from "@/components/Logo";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/use-auth";

const AuthCallback = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Authenticating...');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          setStatus('error');
          setMessage('Authentication failed. Please try again.');
          console.error('Auth callback error:', error);
          setTimeout(() => navigate('/'), 3000);
          return;
        }

        if (data.session) {
          // Get user profile to determine role
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.session.user.id)
            .single();
          
          setStatus('success');
          setMessage('Successfully signed in!');
          
          // Redirect based on user role
          setTimeout(() => {
            if (profile?.role === 'owner') {
              navigate('/owner/dashboard');
            } else {
              navigate('/home');
            }
          }, 1500);
        } else {
          setStatus('error');
          setMessage('Invalid or expired magic link.');
          setTimeout(() => navigate('/'), 3000);
        }
      } catch (error) {
        setStatus('error');
        setMessage('Something went wrong. Please try again.');
        console.error('Auth callback error:', error);
        setTimeout(() => navigate('/'), 3000);
      }
    };

    handleAuthCallback();
  }, [navigate, user]);

  return (
    <AppShell>
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <div className="text-center">
          <Logo size="lg" className="mx-auto mb-8" />
          
          <div className="max-w-sm mx-auto">
            {/* Loading State */}
            {status === 'loading' && (
              <div className="premium-card p-8 text-center">
                <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
                <h2 className="font-display text-xl font-semibold mb-2">
                  Signing you in...
                </h2>
                <p className="text-sm text-muted-foreground">
                  {message}
                </p>
              </div>
            )}

            {/* Success State */}
            {status === 'success' && (
              <div className="premium-card p-8 text-center animate-fade-in">
                <div className="h-16 w-16 rounded-full bg-gradient-gold flex items-center justify-center shadow-gold mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-primary-foreground" />
                </div>
                <h2 className="font-display text-xl font-semibold mb-2">
                  Welcome back!
                </h2>
                <p className="text-sm text-muted-foreground">
                  {message}
                </p>
                <p className="text-xs text-muted-foreground mt-4">
                  Redirecting you to your dashboard...
                </p>
              </div>
            )}

            {/* Error State */}
            {status === 'error' && (
              <div className="premium-card p-8 text-center">
                <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                  <XCircle className="h-8 w-8 text-destructive" />
                </div>
                <h2 className="font-display text-xl font-semibold mb-2">
                  Authentication Failed
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  {message}
                </p>
                <p className="text-xs text-muted-foreground">
                  Redirecting you back...
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default AuthCallback;
