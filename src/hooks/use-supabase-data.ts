import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, Database } from '@/lib/supabase'

type Salon = Database['public']['Tables']['salons']['Row']
type Barber = Database['public']['Tables']['barbers']['Row']
type Service = Database['public']['Tables']['services']['Row']
type Booking = Database['public']['Tables']['bookings']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']
type Favorite = Database['public']['Tables']['favorites']['Row']

// Salon hooks
export const useSalons = () => {
  return useQuery({
    queryKey: ['salons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('salons')
        .select('*')
        .order('rating', { ascending: false })
      
      if (error) throw error
      return data as Salon[]
    }
  })
}

export const useSalon = (id: string) => {
  return useQuery({
    queryKey: ['salon', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('salons')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) throw error
      return data as Salon
    },
    enabled: !!id
  })
}

// Service hooks
export const useServices = (salonId: string) => {
  return useQuery({
    queryKey: ['services', salonId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('salon_id', salonId)
        .order('price')
      
      if (error) throw error
      return data as Service[]
    },
    enabled: !!salonId
  })
}

// Barber hooks
export const useBarbers = (salonId?: string) => {
  return useQuery({
    queryKey: ['barbers', salonId],
    queryFn: async () => {
      let query = supabase
        .from('barbers')
        .select('*')
      
      if (salonId) {
        query = query.eq('salon_id', salonId)
      }
      
      const { data, error } = await query.order('rating', { ascending: false })
      
      if (error) throw error
      return data as Barber[]
    }
  })
}

export const useBarber = (id: string) => {
  return useQuery({
    queryKey: ['barber', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('barbers')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) throw error
      return data as Barber
    },
    enabled: !!id
  })
}

// Booking hooks
export const useBookings = (customerId?: string) => {
  return useQuery({
    queryKey: ['bookings', customerId],
    queryFn: async () => {
      let query = supabase
        .from('bookings')
        .select(`
          *,
          salons(name, image),
          barbers(name),
          services(name, price)
        `)
      
      if (customerId) {
        query = query.eq('customer_id', customerId)
      }
      
      const { data, error } = await query.order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    },
    enabled: true
  })
}

export const useUpcomingBookings = (customerId?: string) => {
  return useQuery({
    queryKey: ['upcoming-bookings', customerId],
    queryFn: async () => {
      let query = supabase
        .from('bookings')
        .select(`
          *,
          salons(name, image),
          barbers(name),
          services(name, price)
        `)
        .in('status', ['confirmed'])
        .order('date', { ascending: true })
        .order('time', { ascending: true })
      
      if (customerId) {
        query = query.eq('customer_id', customerId)
      }
      
      const { data, error } = await query
      
      if (error) throw error
      return data
    },
    enabled: !!customerId
  })
}

export const usePastBookings = (customerId?: string) => {
  return useQuery({
    queryKey: ['past-bookings', customerId],
    queryFn: async () => {
      let query = supabase
        .from('bookings')
        .select(`
          *,
          salons(name, image),
          barbers(name),
          services(name, price)
        `)
        .in('status', ['completed', 'cancelled'])
        .order('created_at', { ascending: false })
      
      if (customerId) {
        query = query.eq('customer_id', customerId)
      }
      
      const { data, error } = await query
      
      if (error) throw error
      return data
    },
    enabled: !!customerId
  })
}

export const useCreateBooking = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (booking: Omit<Booking, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('bookings')
        .insert(booking)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['upcoming-bookings'] })
      queryClient.invalidateQueries({ queryKey: ['past-bookings'] })
    }
  })
}

export const useUpdateBooking = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, ...update }: Partial<Booking> & { id: string }) => {
      const { data, error } = await supabase
        .from('bookings')
        .update(update)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['upcoming-bookings'] })
      queryClient.invalidateQueries({ queryKey: ['past-bookings'] })
    }
  })
}

// Profile hooks
export const useProfile = (userId?: string) => {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (error) throw error
      return data as Profile
    },
    enabled: !!userId
  })
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, ...update }: Partial<Profile> & { id: string }) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(update)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profile', variables.id] })
    }
  })
}

// Favorites hooks
export const useFavorites = (userId?: string) => {
  return useQuery({
    queryKey: ['favorites', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          *,
          salons(name, image, address),
          barbers(name, specialty)
        `)
        .eq('user_id', userId)
      
      if (error) throw error
      return data
    },
    enabled: !!userId
  })
}

export const useAddFavorite = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (favorite: Omit<Favorite, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('favorites')
        .insert(favorite)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    }
  })
}

export const useRemoveFavorite = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    }
  })
}
