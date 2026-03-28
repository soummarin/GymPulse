export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      trainers: {
        Row: {
          id: string
          name: string
          specialization: string
          phone: string
          email: string
          avatar: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          specialization: string
          phone: string
          email: string
          avatar?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          specialization?: string
          phone?: string
          email?: string
          avatar?: string | null
          created_at?: string
        }
      }
      members: {
        Row: {
          id: string
          name: string
          age: number
          phone: string
          email: string
          gender: 'male' | 'female' | 'other'
          fitness_goal: string
          join_date: string
          avatar: string | null
          trainer_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          age: number
          phone: string
          email: string
          gender: 'male' | 'female' | 'other'
          fitness_goal: string
          join_date: string
          avatar?: string | null
          trainer_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          age?: number
          phone?: string
          email?: string
          gender?: 'male' | 'female' | 'other'
          fitness_goal?: string
          join_date?: string
          avatar?: string | null
          trainer_id?: string | null
          created_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          member_id: string
          plan: 'monthly' | '3-months' | '6-months' | 'yearly'
          start_date: string
          end_date: string
          total_sessions: number | null
          used_sessions: number
          status: 'active' | 'expiring' | 'expired'
          price: number
          created_at: string
        }
        Insert: {
          id?: string
          member_id: string
          plan: 'monthly' | '3-months' | '6-months' | 'yearly'
          start_date: string
          end_date: string
          total_sessions?: number | null
          used_sessions?: number
          status: 'active' | 'expiring' | 'expired'
          price: number
          created_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          plan?: 'monthly' | '3-months' | '6-months' | 'yearly'
          start_date?: string
          end_date?: string
          total_sessions?: number | null
          used_sessions?: number
          status?: 'active' | 'expiring' | 'expired'
          price?: number
          created_at?: string
        }
      }
      attendance: {
        Row: {
          id: string
          member_id: string
          date: string
          check_in: string
          check_out: string | null
          created_at: string
        }
        Insert: {
          id?: string
          member_id: string
          date: string
          check_in: string
          check_out?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          date?: string
          check_in?: string
          check_out?: string | null
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          member_id: string
          date: string
          amount: number
          method: 'cash' | 'card'
          description: string
          created_at: string
        }
        Insert: {
          id?: string
          member_id: string
          date: string
          amount: number
          method: 'cash' | 'card'
          description: string
          created_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          date?: string
          amount?: number
          method?: 'cash' | 'card'
          description?: string
          created_at?: string
        }
      }
      weight_history: {
        Row: {
          id: string
          member_id: string
          date: string
          weight: number
          created_at: string
        }
        Insert: {
          id?: string
          member_id: string
          date: string
          weight: number
          created_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          date?: string
          weight?: number
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          type: 'warning' | 'info' | 'danger'
          message: string
          date: string
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          type: 'warning' | 'info' | 'danger'
          message: string
          date: string
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          type?: 'warning' | 'info' | 'danger'
          message?: string
          date?: string
          read?: boolean
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_gender: 'male' | 'female' | 'other'
      subscription_plan: 'monthly' | '3-months' | '6-months' | 'yearly'
      subscription_status: 'active' | 'expiring' | 'expired'
      payment_method: 'cash' | 'card'
      notification_type: 'warning' | 'info' | 'danger'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
