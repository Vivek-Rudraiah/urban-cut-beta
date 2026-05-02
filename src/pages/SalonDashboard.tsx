import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  Star, 
  Check, 
  X, 
  MessageSquare,
  TrendingUp,
  Users,
  Scissors,
  Bell,
  AlertCircle
} from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Database } from "@/lib/supabase";

type Booking = Database['public']['Tables']['bookings']['Row'] & {
  services: { name: string; price: number; duration: number };
  barbers?: { name: string };
  profiles: { full_name: string; phone: string };
  pickup_address?: {
    address_line1: string;
    city: string;
  };
  booking_date: string;
};

type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';

const SalonDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [vendorNotes, setVendorNotes] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  // Real-time subscription for new bookings
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('bookings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `status=eq.pending`
        },
        (payload) => {
          console.log('New booking received:', payload);
          queryClient.invalidateQueries({ queryKey: ['pending-bookings'] });
          toast.success('New booking request received!');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  // Fetch pending bookings
  const { data: pendingBookings, isLoading: pendingLoading } = useQuery({
    queryKey: ["pending-bookings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          services(name, price, duration),
          barbers(name),
          profiles(full_name, phone)
        `)
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Booking[];
    }
  });

  // Fetch today's bookings
  const { data: todayBookings, isLoading: todayLoading } = useQuery({
    queryKey: ["today-bookings"],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          services(name, price, duration),
          barbers(name),
          profiles(full_name, phone)
        `)
        .gte("booking_date", today)
        .lt("booking_date", new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0])
        .order("booking_date", { ascending: true });

      if (error) throw error;
      return data as Booking[];
    }
  });

  // Fetch dashboard stats
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      
      const [pendingResult, todayResult, monthResult] = await Promise.all([
        supabase.from("bookings").select("id").eq("status", "pending"),
        supabase.from("bookings").select("id").gte("booking_date", today).lt("booking_date", new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
        supabase.from("bookings").select("id").gte("booking_date", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
      ]);

      return {
        pending: pendingResult.data?.length || 0,
        today: todayResult.data?.length || 0,
        month: monthResult.data?.length || 0
      };
    }
  });

  // Accept booking mutation
  const acceptBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from("bookings")
        .update({ 
          status: "confirmed",
          vendor_notes: vendorNotes || "Booking confirmed"
        })
        .eq("id", bookingId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Booking accepted successfully!");
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["today-bookings"] });
      setSelectedBooking(null);
      setVendorNotes("");
    },
    onError: () => {
      toast.error("Failed to accept booking");
    }
  });

  // Reject booking mutation
  const rejectBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from("bookings")
        .update({ 
          status: "rejected",
          vendor_notes: vendorNotes || "Booking rejected"
        })
        .eq("id", bookingId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Booking rejected");
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
      setSelectedBooking(null);
      setVendorNotes("");
      setShowRejectDialog(false);
    },
    onError: () => {
      toast.error("Failed to reject booking");
    }
  });

  // Start service mutation
  const startServiceMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from("bookings")
        .update({ 
          status: "in_progress",
          actual_start_time: new Date().toISOString()
        })
        .eq("id", bookingId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Service started!");
      queryClient.invalidateQueries({ queryKey: ["today-bookings"] });
    },
    onError: () => {
      toast.error("Failed to start service");
    }
  });

  // Complete service mutation
  const completeServiceMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from("bookings")
        .update({ 
          status: "completed",
          actual_end_time: new Date().toISOString()
        })
        .eq("id", bookingId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Service completed!");
      queryClient.invalidateQueries({ queryKey: ["today-bookings"] });
    },
    onError: () => {
      toast.error("Failed to complete service");
    }
  });

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      case 'no_show': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <AppShell>
      <PageHeader title="Salon Dashboard" />
      
      <div className="p-5 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats?.pending || 0}</p>
                </div>
                <Bell className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Today</p>
                  <p className="text-2xl font-bold text-blue-600">{stats?.today || 0}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p className="text-2xl font-bold text-green-600">{stats?.month || 0}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Bookings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Pending Bookings ({pendingBookings?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading pending bookings...</p>
              </div>
            ) : !pendingBookings || pendingBookings.length === 0 ? (
              <div className="text-center py-8">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-2">No pending bookings</h3>
                <p className="text-muted-foreground text-sm">
                  All bookings have been processed. Check back for new bookings.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingBookings.map((booking) => (
                  <div key={booking.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold">{booking.services.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {booking.services.duration} minutes • ₹{booking.services.price}
                        </p>
                      </div>
                      <Badge className={getStatusColor(booking.status as BookingStatus)}>
                        Pending
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>{booking.profiles.full_name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span>{booking.profiles.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span className="text-xs">
                          {booking.pickup_address?.address_line1}, {booking.pickup_address?.city}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{formatTime(booking.booking_date)}</span>
                      </div>
                    </div>

                    {booking.notes && (
                      <div className="mt-3 p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-1">Customer Notes:</p>
                        <p className="text-sm text-muted-foreground">{booking.notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2 mt-4">
                      <Button
                        onClick={() => {
                          setSelectedBooking(booking);
                          acceptBookingMutation.mutate(booking.id);
                        }}
                        disabled={acceptBookingMutation.isPending}
                        className="flex-1"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Accept
                      </Button>
                      
                      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            onClick={() => setSelectedBooking(booking)}
                            className="flex-1"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Reject Booking</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p>Are you sure you want to reject this booking?</p>
                            <Textarea
                              placeholder="Reason for rejection (optional)"
                              value={vendorNotes}
                              onChange={(e) => setVendorNotes(e.target.value)}
                            />
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                onClick={() => setShowRejectDialog(false)}
                                className="flex-1"
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={() => {
                                  if (selectedBooking) {
                                    rejectBookingMutation.mutate(selectedBooking.id);
                                  }
                                }}
                                disabled={rejectBookingMutation.isPending}
                                variant="destructive"
                                className="flex-1"
                              >
                                Reject Booking
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Bookings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todayLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading today's bookings...</p>
              </div>
            ) : !todayBookings || todayBookings.length === 0 ? (
              <div className="text-center py-8">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-2">No bookings for today</h3>
                <p className="text-muted-foreground text-sm">
                  No appointments scheduled for today. Check back for new bookings.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayBookings.map((booking) => (
                  <div key={booking.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold">{booking.services.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {booking.services.duration} minutes • ₹{booking.services.price}
                        </p>
                      </div>
                      <Badge className={getStatusColor(booking.status as BookingStatus)}>
                        {booking.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>{booking.profiles.full_name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{formatTime(booking.booking_date)}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      {booking.status === 'confirmed' && (
                        <Button
                          onClick={() => startServiceMutation.mutate(booking.id)}
                          disabled={startServiceMutation.isPending}
                          className="flex-1"
                        >
                          Start Service
                        </Button>
                      )}
                      
                      {booking.status === 'in_progress' && (
                        <Button
                          onClick={() => completeServiceMutation.mutate(booking.id)}
                          disabled={completeServiceMutation.isPending}
                          className="flex-1"
                        >
                          Complete Service
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default SalonDashboard;
