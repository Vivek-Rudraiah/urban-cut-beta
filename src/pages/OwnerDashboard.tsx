import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Star,
  Settings,
  LogOut,
  Building,
  ArrowRight,
  BarChart3,
  UserCheck
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useBookings } from "@/hooks/use-supabase";
import { cn } from "@/lib/utils";

const OwnerDashboard = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: bookings, isLoading } = useBookings();

  // Mock stats for demo
  const stats = [
    {
      title: "Today's Bookings",
      value: "12",
      change: "+2 from yesterday",
      icon: Calendar,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Total Revenue",
      value: "$2,450",
      change: "+15% this week",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Active Clients",
      value: "186",
      change: "+8 new this month",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    {
      title: "Avg Rating",
      value: "4.8",
      change: "+0.2 this month",
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50"
    }
  ];

  const recentBookings = bookings?.slice(0, 5) || [];

  return (
    <AppShell>
      {/* Header */}
      <PageHeader
        title={`Owner Dashboard`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-1" />
              Settings
            </Button>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-1" />
              Sign Out
            </Button>
          </div>
        }
      />

      <div className="px-5 pb-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={index} className="premium-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-display font-semibold mt-1">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                  </div>
                  <div className={cn("h-10 w-10 rounded-full flex items-center justify-center", stat.bgColor)}>
                    <stat.icon className={cn("h-5 w-5", stat.color)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="premium-card">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-between"
              onClick={() => navigate('/owner/calendar')}
            >
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>View Calendar</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full justify-between"
              onClick={() => navigate('/owner/bookings')}
            >
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Manage Bookings</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full justify-between"
              onClick={() => navigate('/owner/analytics')}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                <span>View Analytics</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full justify-between"
              onClick={() => navigate('/owner/clients')}
            >
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4" />
                <span>Client Management</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Recent Bookings */}
        <Card className="premium-card">
          <CardHeader>
            <CardTitle className="text-lg">Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 animate-pulse">
                    <div className="h-10 w-10 rounded-full bg-muted"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-muted rounded w-24 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-32"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentBookings.length > 0 ? (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <div className="h-10 w-10 rounded-full bg-gradient-gold flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{booking.services?.name || 'Service'}</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.date} • {booking.time}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${booking.total_price}</p>
                      <p className="text-xs text-muted-foreground capitalize">{booking.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No recent bookings</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Salon Info */}
        <Card className="premium-card">
          <CardHeader>
            <CardTitle className="text-lg">Your Salon</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-xl bg-gradient-gold flex items-center justify-center">
                  <Building className="h-8 w-8 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold">Your Salon Name</h3>
                  <p className="text-sm text-muted-foreground">123 Main Street, NYC</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm">4.8 (156 reviews)</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-display gold-text">8</p>
                  <p className="text-xs text-muted-foreground">Staff</p>
                </div>
                <div>
                  <p className="text-2xl font-display gold-text">12</p>
                  <p className="text-xs text-muted-foreground">Services</p>
                </div>
                <div>
                  <p className="text-2xl font-display gold-text">9am-9pm</p>
                  <p className="text-xs text-muted-foreground">Hours</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default OwnerDashboard;
