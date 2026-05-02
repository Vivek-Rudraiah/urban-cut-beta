import { useSalons, useBarbers, useServices, useUpcomingBookings, usePastBookings } from '@/hooks/use-supabase'
import { useAuth } from '@/hooks/use-auth'
import { Barber, Salon, Service } from '@/lib/data'

// Adapter functions to maintain compatibility with existing components
export const useSalonsData = () => {
  const { data: salons, isLoading, error } = useSalons()
  
  return {
    salons: salons?.map(s => ({
      id: s.id,
      name: s.name,
      image: s.image,
      hero: s.hero,
      rating: s.rating,
      reviews: s.reviews,
      distance: s.distance,
      waitTime: s.wait_time,
      openNow: s.open_now,
      address: s.address,
      description: s.description,
      services: [], // Will be loaded separately
      barberIds: [] // Will be loaded separately
    })) || [],
    isLoading,
    error
  }
}

export const useSalonWithDetails = (id: string) => {
  const { data: salon, isLoading: salonLoading } = useSalons()
  const { data: services, isLoading: servicesLoading } = useServices(id)
  const { data: barbers, isLoading: barbersLoading } = useBarbers(id)
  
  const currentSalon = salon?.find(s => s.id === id)
  
  return {
    salon: currentSalon ? {
      id: currentSalon.id,
      name: currentSalon.name,
      image: currentSalon.image,
      hero: currentSalon.hero,
      rating: currentSalon.rating,
      reviews: currentSalon.reviews,
      distance: currentSalon.distance,
      waitTime: currentSalon.wait_time,
      openNow: currentSalon.open_now,
      address: currentSalon.address,
      description: currentSalon.description,
      services: services?.map(s => ({
        id: s.id,
        name: s.name,
        duration: s.duration,
        price: s.price
      })) || [],
      barberIds: barbers?.map(b => b.id) || []
    } : null,
    isLoading: salonLoading || servicesLoading || barbersLoading
  }
}

export const useBarbersData = (salonId?: string) => {
  const { data: barbers, isLoading, error } = useBarbers(salonId)
  
  return {
    barbers: barbers?.map(b => ({
      id: b.id,
      name: b.name,
      specialty: b.specialty,
      rating: b.rating,
      reviews: b.reviews,
      photo: b.photo,
      status: b.status as 'available' | 'busy' | 'off',
      busyUntil: b.busy_until,
      salonId: b.salon_id
    })) || [],
    isLoading,
    error
  }
}

export const useBookingsData = () => {
  const { user } = useAuth()
  const { data: upcoming, isLoading: upcomingLoading } = useUpcomingBookings(user?.id)
  const { data: past, isLoading: pastLoading } = usePastBookings(user?.id)
  
  return {
    upcomingBookings: upcoming?.map(b => ({
      id: b.id,
      salon: b.salons?.name || '',
      barber: b.barbers?.name || '',
      service: b.services?.name || '',
      date: b.date,
      time: b.time
    })) || [],
    pastBookings: past?.map(b => ({
      id: b.id,
      salon: b.salons?.name || '',
      barber: b.barbers?.name || '',
      service: b.services?.name || '',
      date: b.date,
      time: b.time
    })) || [],
    isLoading: upcomingLoading || pastLoading
  }
}

// Helper functions for compatibility
export const getSalon = (id: string, salons: Salon[]) => 
  salons.find(s => s.id === id)

export const getBarber = (id: string, barbers: Barber[]) => 
  barbers.find(b => b.id === id)
