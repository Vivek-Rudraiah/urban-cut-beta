import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, Clock, MapPin, Phone, User, Star, Check, Scissors } from "lucide-react";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
}

interface Barber {
  id: string;
  name: string;
  rating: number;
  specialties: string[];
  available: boolean;
}

interface Address {
  id: string;
  label: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  is_default: boolean;
}

const CustomerLanding = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [bookingNotes, setBookingNotes] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: ""
  });

  // Fetch services
  const { data: services, isLoading: servicesLoading } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("name");
      
      if (error) throw error;
      return data as Service[];
    }
  });

  // Fetch barbers
  const { data: barbers, isLoading: barbersLoading } = useQuery({
    queryKey: ["barbers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("barbers")
        .select("*")
        .eq("available", true)
        .order("rating", { ascending: false });
      
      if (error) throw error;
      return data as Barber[];
    }
  });

  // Fetch customer addresses
  const { data: addresses, refetch: refetchAddresses } = useQuery({
    queryKey: ["customer-addresses", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("customer_addresses")
        .select("*")
        .eq("customer_id", user.id)
        .order("is_default", { ascending: false });
      
      if (error) throw error;
      return data as Address[];
    },
    enabled: !!user
  });

  // Handle address submission
  const handleAddAddress = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("customer_addresses")
        .insert({
          customer_id: user.id,
          ...newAddress,
          is_default: addresses?.length === 0
        });

      if (error) throw error;

      toast.success("Address added successfully");
      setShowAddressForm(false);
      setNewAddress({
        label: "Home",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        postal_code: ""
      });
      refetchAddresses();
    } catch (error) {
      toast.error("Failed to add address");
    }
  };

  // Handle booking submission
  const handleBookService = async () => {
    if (!user || !selectedService || !selectedAddress) {
      toast.error("Please select service and address");
      return;
    }

    try {
      const bookingData = {
        customer_id: user.id,
        salon_id: "single-salon-id", // Since single shop
        service_id: selectedService.id,
        barber_id: selectedBarber?.id,
        pickup_address: selectedAddress,
        notes: bookingNotes,
        status: "pending",
        booking_date: new Date().toISOString(),
        estimated_duration: selectedService.duration
      };

      const { data, error } = await supabase
        .from("bookings")
        .insert(bookingData)
        .select()
        .single();

      if (error) throw error;

      toast.success("Booking request sent! Waiting for salon confirmation.");
      navigate("/booking-confirmation", { state: { booking: data } });
    } catch (error) {
      toast.error("Failed to create booking");
    }
  };

  return (
    <AppShell>
      <PageHeader title="Book a Service" />
      
      <div className="p-5 space-y-6">
        {/* Service Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scissors className="h-5 w-5" />
              Select Service
            </CardTitle>
          </CardHeader>
          <CardContent>
            {servicesLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading services...</p>
              </div>
            ) : services && services.length === 0 ? (
              <div className="text-center py-8">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Scissors className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-2">No services available</h3>
                <p className="text-muted-foreground text-sm">
                  Services are currently unavailable. Please check back later.
                </p>
              </div>
            ) : (
              <div className="grid gap-3">
                {services?.map((service) => (
                  <div
                    key={service.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedService?.id === service.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedService(service)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{service.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {service.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {service.duration}min
                          </span>
                          <Badge variant="secondary">{service.category}</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">
                          ₹{service.price}
                        </p>
                        {selectedService?.id === service.id && (
                          <Check className="h-5 w-5 text-primary mt-1" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Barber Selection */}
        {selectedService && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Preferred Barber (Optional)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {barbersLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading barbers...</p>
                </div>
              ) : barbers && barbers.length === 0 ? (
                <div className="text-center py-8">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <User className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">No barbers available</h3>
                  <p className="text-muted-foreground text-sm">
                    All barbers are currently busy. Please try again later.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3">
                  <div
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedBarber === null
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedBarber(null)}
                  >
                    <p className="font-medium">No Preference</p>
                    <p className="text-sm text-muted-foreground">
                      Assign any available barber
                    </p>
                  </div>
                  {barbers?.map((barber) => (
                    <div
                      key={barber.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedBarber?.id === barber.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedBarber(barber)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{barber.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm ml-1">{barber.rating}</span>
                            </div>
                            <div className="flex gap-1">
                              {barber.specialties.slice(0, 2).map((specialty, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {specialty}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        {selectedBarber?.id === barber.id && (
                          <Check className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Address Selection */}
        {selectedService && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Service Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {addressesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading addresses...</p>
                </div>
              ) : addresses && addresses.length === 0 ? (
                <div className="text-center py-8">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <MapPin className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">No addresses saved</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Add your first address to get started with booking.
                  </p>
                  <Button onClick={() => setShowAddressForm(true)}>
                    <MapPin className="h-4 w-4 mr-2" />
                    Add Address
                  </Button>
                </div>
              ) : (
                <div className="grid gap-3">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedAddress?.id === address.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedAddress(address)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{address.label}</p>
                            {address.is_default && (
                              <Badge variant="secondary" className="text-xs">
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {address.address_line1}
                            {address.address_line2 && `, ${address.address_line2}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}, {address.state} {address.postal_code}
                          </p>
                        </div>
                        {selectedAddress?.id === address.id && (
                          <Check className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Separator />

              <Button
                variant="outline"
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="w-full"
              >
                {showAddressForm ? "Cancel" : "+ Add New Address"}
              </Button>

              {showAddressForm && (
                <div className="space-y-4 p-4 border rounded-lg">
                  <div>
                    <Label htmlFor="label">Address Label</Label>
                    <Select
                      value={newAddress.label}
                      onValueChange={(value) => setNewAddress(prev => ({ ...prev, label: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Home">Home</SelectItem>
                        <SelectItem value="Office">Office</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="address_line1">Address Line 1</Label>
                    <Input
                      id="address_line1"
                      value={newAddress.address_line1}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, address_line1: e.target.value }))}
                      placeholder="Street address"
                    />
                  </div>

                  <div>
                    <Label htmlFor="address_line2">Address Line 2 (Optional)</Label>
                    <Input
                      id="address_line2"
                      value={newAddress.address_line2}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, address_line2: e.target.value }))}
                      placeholder="Apartment, suite, etc."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress(prev => ({ ...prev, city: e.target.value }))}
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <Label htmlFor="postal_code">Postal Code</Label>
                      <Input
                        id="postal_code"
                        value={newAddress.postal_code}
                        onChange={(e) => setNewAddress(prev => ({ ...prev, postal_code: e.target.value }))}
                        placeholder="PIN code"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, state: e.target.value }))}
                      placeholder="State"
                    />
                  </div>

                  <Button onClick={handleAddAddress} className="w-full">
                    Add Address
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Booking Notes */}
        {selectedService && selectedAddress && (
          <Card>
            <CardHeader>
              <CardTitle>Additional Notes (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Any special requests or notes for the salon..."
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                rows={3}
              />
            </CardContent>
          </Card>
        )}

        {/* Booking Summary */}
        {selectedService && selectedAddress && (
          <Card>
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Service:</span>
                <span className="font-medium">{selectedService.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">{selectedService.duration} minutes</span>
              </div>
              <div className="flex justify-between">
                <span>Barber:</span>
                <span className="font-medium">
                  {selectedBarber?.name || "No Preference"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Address:</span>
                <span className="font-medium text-sm">
                  {selectedAddress.address_line1}, {selectedAddress.city}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-primary">₹{selectedService.price}</span>
              </div>

              <Button onClick={handleBookService} className="w-full" size="lg">
                Confirm Booking
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default CustomerLanding;
