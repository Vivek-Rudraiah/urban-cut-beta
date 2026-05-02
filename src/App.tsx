import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { CustomerRoute, OwnerRoute } from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import Entry from "./pages/Entry";
import CustomerAuth from "./pages/CustomerAuth";
import OwnerAuth from "./pages/OwnerAuth";
import AuthCallback from "./pages/AuthCallback";
import CustomerLanding from "./pages/CustomerLanding";
import SalonDashboard from "./pages/SalonDashboard";
import BookingConfirmation from "./pages/BookingConfirmation";
import Home from "./pages/Home";
import Salons from "./pages/Salons";
import SalonDetail from "./pages/SalonDetail";
import Booking from "./pages/Booking";
import Confirmation from "./pages/Confirmation";
import Profile from "./pages/Profile";
import OwnerDashboard from "./pages/OwnerDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Entry />} />
              <Route path="/auth/customer" element={<CustomerAuth />} />
              <Route path="/auth/owner" element={<OwnerAuth />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              
              {/* Customer Routes */}
              <Route path="/customer/landing" element={
                <CustomerRoute>
                  <CustomerLanding />
                </CustomerRoute>
              } />
              <Route path="/home" element={
                <CustomerRoute>
                  <CustomerLanding />
                </CustomerRoute>
              } />
              <Route path="/salons" element={
                <CustomerRoute>
                  <Salons />
                </CustomerRoute>
              } />
              <Route path="/salons/:id" element={
                <CustomerRoute>
                  <SalonDetail />
                </CustomerRoute>
              } />
              <Route path="/booking" element={
                <CustomerRoute>
                  <Booking />
                </CustomerRoute>
              } />
              <Route path="/confirmation" element={
                <CustomerRoute>
                  <Confirmation />
                </CustomerRoute>
              } />
              <Route path="/booking-confirmation" element={
                <CustomerRoute>
                  <BookingConfirmation />
                </CustomerRoute>
              } />
              <Route path="/profile" element={
                <CustomerRoute>
                  <Profile />
                </CustomerRoute>
              } />
              
              {/* Owner Routes */}
              <Route path="/salon/dashboard" element={
                <OwnerRoute>
                  <SalonDashboard />
                </OwnerRoute>
              } />
              <Route path="/owner/dashboard" element={
                <OwnerRoute>
                  <SalonDashboard />
                </OwnerRoute>
              } />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
