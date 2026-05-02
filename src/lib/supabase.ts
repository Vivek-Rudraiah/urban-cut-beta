import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Database {
  public: {
    Tables: {
      salons: {
        Row: {
          id: string
          name: string
          image: string
          hero: string
          rating: number
          reviews: number
          distance: string
          wait_time: string
          open_now: boolean
          address: string
          description: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['salons']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Database['public']['Tables']['salons']['Row'], 'id' | 'created_at' | 'updated_at'>>
      }
      services: {
        Row: {
          id: string
          salon_id: string
          name: string
          duration: string
          price: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at' | 'updated_at'>>
      }
      barbers: {
        Row: {
          id: string
          salon_id: string
          name: string
          specialty: string
          rating: number
          reviews: number
          photo: string
          status: 'available' | 'busy' | 'off'
          busy_until?: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['barbers']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Database['public']['Tables']['barbers']['Row'], 'id' | 'created_at' | 'updated_at'>>
      }
      bookings: {
        Row: {
          id: string
          customer_id: string
          salon_id: string
          barber_id: string
          service_id: string
          date: string
          time: string
          status: 'confirmed' | 'completed' | 'cancelled'
          payment_method: 'card' | 'apple' | 'cash'
          notes?: string
          total_price: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at' | 'updated_at'>>
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          phone?: string
          avatar_url?: string
          membership_tier: 'bronze' | 'silver' | 'gold'
          visit_count: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>>
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          salon_id?: string
          barber_id?: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['favorites']['Row'], 'id' | 'created_at'>
        Update: Partial<Omit<Database['public']['Tables']['favorites']['Row'], 'id' | 'created_at'>>
      }
    }
  }
}
