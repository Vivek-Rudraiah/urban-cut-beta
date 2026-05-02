import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  Check, 
  ArrowLeft,
  RefreshCw
} from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface Booking {
  id: string;
  status: string;
  services: { name: string; price: number; duration: number };
  barbers?: { name: string };
  pickup_address: {
    address_line1: string;
    city: string;
    state: string;
    postal_code: string;
  };
  notes?: string;
  created_at: string;
}

const BookingConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(location.state?.booking || null);
  const [loading, setLoading] = useState(false);

  // Real-time booking status updates
  useEffect(() => {
    if (!booking?.id) return;

    const channel = supabase
      .channel(`booking-${booking.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bookings',
          filter: `id=eq.${booking.id}`
        },
        (payload) => {
          console.log('Booking status updated:', payload);
          setBooking(prev => prev ? { ...prev, ...payload.new } : null);
          
          // Show notification for status changes
          const newStatus = payload.new.status;
          if (newStatus === 'confirmed') {
            toast.success('Booking confirmed! Salon will contact you soon.');
          } else if (newStatus === 'rejected') {
            toast.error('Booking was rejected. Please try booking again.');
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [booking?.id]);

  // Fetch booking details if not provided
  useEffect(() => {
    if (!booking && user) {
      // This would typically come from navigation state
      navigate('/customer/landing');
    }
  }, [booking, user, navigate]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case 'pending': return 'Waiting for salon confirmation...';
      case 'confirmed': return 'Booking confirmed! Preparing for your service.';
      case 'rejected': return 'Booking was rejected by the salon.';
      case 'in_progress': return 'Service is in progress.';
      case 'completed': return 'Service completed successfully!';
      case 'cancelled': return 'Booking was cancelled.';
      default: return 'Status unknown';
    }
  };

  const handleCancelBooking = async () => {
    if (!booking) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", booking.id);

      if (error) throw error;

      toast.success("Booking cancelled");
      navigate('/customer/landing');
    } catch (error) {
      toast.error("Failed to cancel booking");
    } finally {
      setLoading(false);
    }
  };

  const handleBookAgain = () => {
    navigate('/customer/landing');
  };

  if (!booking) {
    return (
      <AppShell>
        <PageHeader title="Booking Confirmation" />
        <div className="p-5">
          <Card>
            <CardContent className="text-center py-8">
              <p>Booking information not found.</p>
              <Button onClick={() => navigate('/customer/landing')} className="mt-4">
                Go to Booking
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader title="Booking Confirmation" />
      
      <div className="p-5 space-y-6">
        {/* Status Card */}
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="mb-4">
                <Badge className={getStatusColor(booking.status)} variant="secondary">
                  {booking.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              <h2 className="text-2xl font-bold mb-2">
                {booking.status === 'confirmed' ? 'Booking Confirmed!' : 'Booking Placed!'}
              </h2>
              <p className="text-muted-foreground">
                {getStatusMessage(booking.status)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Booking Details */}
        <Card>
          <CardHeader>
            <CardTitle>Booking Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span>Service:</span>
              <span className="font-medium">{booking.services.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Duration:</span>
              <span className="font-medium">{booking.services.duration} minutes</span>
            </div>
            <div className="flex justify-between">
              <span>Price:</span>
              <span className="font-medium text-primary">₹{booking.services.price}</span>
            </div>
            {booking.barbers && (
              <div className="flex justify-between">
                <span>Barber:</span>
                <span className="font-medium">{booking.barbers.name}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Booking ID:</span>
              <span className="font-medium text-sm">{booking.id.slice(0, 8)}...</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span>Total Amount:</span>
              <span className="text-lg font-bold text-primary">₹{booking.services.price}</span>
            </div>
          </CardContent>
        </Card>

        {/* Service Address */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Service Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="font-medium">{booking.pickup_address.address_line1}</p>
              <p className="text-muted-foreground">
                {booking.pickup_address.city}, {booking.pickup_address.state} {booking.pickup_address.postal_code}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        {booking.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Additional Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{booking.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {booking.status === 'pending' && (
            <Button
              onClick={handleCancelBooking}
              variant="outline"
              className="w-full"
              disabled={loading}
            >
              Cancel Booking
            </Button>
          )}
          
          {booking.status === 'rejected' && (
            <Button onClick={handleBookAgain} className="w-full">
              Book Again
            </Button>
          )}
          
          {booking.status === 'completed' && (
            <Button onClick={handleBookAgain} className="w-full">
              Book Another Service
            </Button>
          )}

          <Button
            onClick={() => navigate('/customer/landing')}
            variant="outline"
            className="w-full"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Booking
          </Button>
        </div>

        {/* Real-time Update Indicator */}
        {booking.status === 'pending' && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Waiting for salon confirmation...</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default BookingConfirmation;
