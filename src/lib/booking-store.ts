import { useCreateBooking, useUpcomingBookings, usePastBookings } from '@/hooks/use-supabase'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'sonner'

// Gradual replacement for localStorage booking store
export const useBookingStore = () => {
  const { user } = useAuth()
  const createBookingMutation = useCreateBooking()
  const { data: upcomingBookings, isLoading: upcomingLoading } = useUpcomingBookings(user?.id)
  const { data: pastBookings, isLoading: pastLoading } = usePastBookings(user?.id)

  const createBooking = async (bookingData: {
    salon_id: string
    barber_id: string
    service_id: string
    date: string
    time: string
    payment_method: 'card' | 'apple' | 'cash'
    notes?: string
    total_price: number
  }) => {
    if (!user) {
      toast.error('Please sign in to make a booking')
      return null
    }

    try {
      const booking = await createBookingMutation.mutateAsync({
        customer_id: user.id,
        status: 'confirmed',
        ...bookingData
      })
      
      toast.success('Booking confirmed!')
      return booking
    } catch (error: unknown) {
      toast.error((error instanceof Error ? error.message : 'Unknown error') || 'Failed to create booking')
      return null
    }
  }

  const cancelBooking = async (bookingId: string) => {
    // Implementation for canceling bookings
    toast.info('Cancel booking feature coming soon')
  }

  const rescheduleBooking = async (bookingId: string, newDate: string, newTime: string) => {
    // Implementation for rescheduling bookings
    toast.info('Reschedule feature coming soon')
  }

  return {
    // Data
    upcomingBookings: upcomingBookings || [],
    pastBookings: pastBookings || [],
    isLoading: upcomingLoading || pastLoading,
    
    // Actions
    createBooking,
    cancelBooking,
    rescheduleBooking,
    
    // Mutation states
    isCreating: createBookingMutation.isPending
  }
}

// Hook for booking availability checking
export const useBookingAvailability = () => {
  const checkAvailability = async (
    salonId: string,
    barberId: string,
    date: string,
    time: string
  ) => {
    // This would check if the slot is available
    // For now, return true (available)
    return true
  }

  const getAvailableSlots = async (salonId: string, date: string) => {
    // This would return available time slots for a given date
    // For now, return mock slots
    return ["10:00", "10:30", "11:00", "11:30", "1:00", "1:30", "2:00", "3:00", "3:30", "4:00", "5:00", "6:00"]
  }

  return {
    checkAvailability,
    getAvailableSlots
  }
}
