import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/supabase'
import { Barber } from '@/lib/data'
import { useAuth } from './use-supabase-auth'

type Booking = Database['public']['Tables']['bookings']['Row'] & {
  salons: { name: string; image: string }
  barbers: { name: string }
  services: { name: string; price: number }
}

export const useRealtimeBookings = (salonId?: string) => {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    // Initial fetch
    const fetchBookings = async () => {
      try {
        let query = supabase
          .from('bookings')
          .select(`
            *,
            salons(name, image),
            barbers(name),
            services(name, price)
          `)
          .order('created_at', { ascending: false })

        if (salonId) {
          query = query.eq('salon_id', salonId)
        } else {
          query = query.eq('customer_id', user.id)
        }

        const { data, error } = await query
        if (error) throw error
        setBookings(data as Booking[])
      } catch (error: unknown) {
        console.error('Error fetching bookings:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()

    // Set up real-time subscription
    const channel = supabase
      .channel('bookings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          ...(salonId ? { filter: `salon_id=eq.${salonId}` } : {})
        },
        async (payload) => {
          console.log('Real-time booking change:', payload)

          // Handle different events
          switch (payload.eventType) {
            case 'INSERT':
              // New booking created
              if (payload.new) {
                const { data: newBooking } = await supabase
                  .from('bookings')
                  .select(`
                    *,
                    salons(name, image),
                    barbers(name),
                    services(name, price)
                  `)
                  .eq('id', payload.new.id)
                  .single()
                
                if (newBooking) {
                  setBookings(prev => [newBooking as Booking, ...prev])
                }
              }
              break

            case 'UPDATE':
              // Booking updated
              if (payload.new) {
                const { data: updatedBooking } = await supabase
                  .from('bookings')
                  .select(`
                    *,
                    salons(name, image),
                    barbers(name),
                    services(name, price)
                  `)
                  .eq('id', payload.new.id)
                  .single()
                
                if (updatedBooking) {
                  setBookings(prev => 
                    prev.map(b => b.id === payload.new.id ? updatedBooking as Booking : b)
                  )
                }
              }
              break

            case 'DELETE':
              // Booking deleted
              if (payload.old) {
                setBookings(prev => prev.filter(b => b.id !== payload.old.id))
              }
              break
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, salonId])

  return { bookings, loading }
}

// Hook for real-time barber availability
export const useRealtimeBarbers = (salonId?: string) => {
  const [barbers, setBarbers] = useState<Barber[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initial fetch
    const fetchBarbers = async () => {
      try {
        let query = supabase
          .from('barbers')
          .select('*')
          .order('rating', { ascending: false })

        if (salonId) {
          query = query.eq('salon_id', salonId)
        }

        const { data, error } = await query
        if (error) throw error
        setBarbers(data || [])
      } catch (error: unknown) {
        console.error('Error fetching barbers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBarbers()

    // Set up real-time subscription
    const channel = supabase
      .channel('barbers-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'barbers',
          ...(salonId ? { filter: `salon_id=eq.${salonId}` } : {})
        },
        (payload) => {
          console.log('Real-time barber change:', payload)
          
          if (payload.new) {
            setBarbers(prev => 
              prev.map(b => b.id === payload.new.id ? { ...b, ...payload.new } : b)
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [salonId])

  return { barbers, loading }
}

// Hook for real-time instant slots
export const useRealtimeInstantSlots = () => {
  const [slots, setSlots] = useState<{id: string; salon: string; barber: string; time: string; price: number}[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // This would typically query for available slots in the next few hours
    const fetchInstantSlots = async () => {
      try {
        // For now, return mock data that matches the original format
        const mockSlots = [
          { id: "i1", salon: "Noir Atelier", barber: "Marcus Vale", time: "in 15 min", price: 55 },
          { id: "i2", salon: "Maison D'Or", barber: "Sofia Lin", time: "in 25 min", price: 65 },
          { id: "i3", salon: "Noir Atelier", barber: "Kai Tanaka", time: "in 40 min", price: 60 },
        ]
        setSlots(mockSlots)
      } catch (error: unknown) {
        console.error('Error fetching instant slots:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchInstantSlots()

    // Set up real-time subscription for booking changes that might affect availability
    const channel = supabase
      .channel('instant-slots')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings'
        },
        () => {
          // Refetch instant slots when bookings change
          fetchInstantSlots()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { slots, loading }
}
