import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, ArrowLeft, Sparkles, Shield, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CustomerAuth = () => {
  const navigate = useNavigate();
  const { signInWithMagicLink, signUp } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPhone, setShowPhone] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const handleMagicLinkSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    setIsLoading(true);
    try {
      await signInWithMagicLink(email);
      setMagicLinkSent(true);
      toast.success("Magic link sent! Check your email.");
    } catch (error: unknown) {
      toast.error((error instanceof Error ? error.message : 'Unknown error') || "Failed to send magic link");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, fullName, 'customer');
      setMagicLinkSent(true);
      toast.success("Account created! Check your email for the magic link.");
    } catch (error: unknown) {
      toast.error((error instanceof Error ? error.message : 'Unknown error') || "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  if (magicLinkSent) {
    return (
      <AppShell>
        <div className="min-h-screen flex flex-col">
          {/* Header */}
          <div className="px-5 pt-6 pb-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-sm">Back</span>
            </button>
          </div>

          {/* Success State */}
          <div className="flex-1 px-5 flex flex-col justify-center animate-fade-in-up">
            <div className="max-w-sm mx-auto w-full text-center">
              <div className="h-20 w-20 rounded-full bg-gradient-gold flex items-center justify-center shadow-gold mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-primary-foreground" />
              </div>
              
              <h1 className="font-display text-2xl font-semibold mb-3">
                Check your email
              </h1>
              
              <p className="text-sm text-muted-foreground mb-6">
                We've sent a magic link to <span className="font-medium">{email}</span>. 
                Click the link to sign in instantly.
              </p>

              <div className="premium-card p-4 text-left space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-primary" />
                  <span>Secure, password-free login</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span>Link expires in 24 hours</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Bank-level security</span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Button
                  onClick={() => setMagicLinkSent(false)}
                  variant="outline"
                  className="w-full"
                >
                  Use different email
                </Button>
                
                <p className="text-xs text-muted-foreground">
                  Didn't receive the email? Check your spam folder or try again.
                </p>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm">Back</span>
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 px-5 flex flex-col justify-center animate-fade-in-up">
          <div className="max-w-sm mx-auto w-full">
            {/* Logo */}
            <div className="text-center mb-8">
              <Logo size="md" />
              <h1 className="font-display text-2xl font-semibold mt-4">
                Customer Sign In
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                Magic link login • No password needed
              </p>
            </div>

            {/* Auth Form */}
            <Card className="premium-card border-0">
              <CardContent className="p-6">
                <form onSubmit={handleMagicLinkSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  {/* Optional Phone Field */}
                  {showPhone && (
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number (Optional)</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        For future SMS notifications
                      </p>
                    </div>
                  )}

                  {/* Full Name for New Users */}
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave blank if you already have an account
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-full bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:opacity-90"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending..." : fullName ? "Create Account & Sign In" : "Send Magic Link"}
                  </Button>

                  <button
                    type="button"
                    onClick={() => setShowPhone(!showPhone)}
                    className="w-full text-xs text-muted-foreground hover:text-foreground transition"
                  >
                    {showPhone ? "Remove phone number" : "+ Add phone number (optional)"}
                  </button>
                </form>
              </CardContent>
            </Card>

            {/* Trust Indicators */}
            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                <span>Secure</span>
              </div>
              <div className="flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                <span>Instant</span>
              </div>
              <div className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                <span>Password-free</span>
              </div>
            </div>

            {/* Owner Login Link */}
            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">
                Salon owner?{' '}
                <Link 
                  to="/auth/owner" 
                  className="text-primary hover:text-primary-glow transition font-medium"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default CustomerAuth;
