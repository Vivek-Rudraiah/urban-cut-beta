import { useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { User, Building, Shield, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const Entry = () => {
  const navigate = useNavigate();

  return (
    <AppShell>
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <div className="px-5 pt-6 pb-4 flex justify-center animate-fade-in">
          <Logo size="lg" />
        </div>

        {/* Hero Section */}
        <div className="flex-1 px-5 flex flex-col justify-center animate-fade-in-up">
          <div className="text-center mb-12">
            <h1 className="font-display text-3xl leading-tight mb-3">
              Welcome to
              <span className="gold-text block">Urban Cut</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Premium salon booking experience for customers and owners
            </p>
          </div>

          {/* Role Selection Cards */}
          <div className="space-y-4 max-w-sm mx-auto w-full">
            {/* Customer Card */}
            <Card 
              className="premium-card border-2 hover:border-primary/50 transition-all duration-300 cursor-pointer hover-lift group"
              onClick={() => navigate("/customer/landing")}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-gradient-gold flex items-center justify-center shadow-gold group-hover:scale-110 transition-transform">
                    <User className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <div className="flex-1 text-left">
                    <h2 className="font-display text-xl font-semibold mb-1">I'm a Customer</h2>
                    <p className="text-sm text-muted-foreground">
                      Book appointments, manage favorites, track visits
                    </p>
                  </div>
                  <Shield className="h-5 w-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="h-3 w-3" />
                  <span>Magic link login • No password needed</span>
                </div>
              </CardContent>
            </Card>

            {/* Owner Card */}
            <Card 
              className="premium-card border-2 hover:border-primary/50 transition-all duration-300 cursor-pointer hover-lift group"
              onClick={() => navigate("/salon/dashboard")}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-gradient-gold flex items-center justify-center shadow-gold group-hover:scale-110 transition-transform">
                    <Building className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <div className="flex-1 text-left">
                    <h2 className="font-display text-xl font-semibold mb-1">I Own a Salon</h2>
                    <p className="text-sm text-muted-foreground">
                      Manage bookings, track revenue, grow your business
                    </p>
                  </div>
                  <Shield className="h-5 w-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="h-3 w-3" />
                  <span>Secure dashboard • Advanced analytics</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 text-center">
            <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                <span>Bank-level security</span>
              </div>
              <div className="flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                <span>Premium experience</span>
              </div>
              <div className="flex items-center gap-1">
                <Building className="h-3 w-3" />
                <span>Trusted by salons</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 text-center">
          <p className="text-xs text-muted-foreground">
            © 2024 Urban Cut. All rights reserved.
          </p>
        </div>
      </div>
    </AppShell>
  );
};

export default Entry;
