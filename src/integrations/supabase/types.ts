export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_invitations: {
        Row: {
          claimed_at: string | null
          claimed_by: string | null
          email: string
        }
        Insert: {
          claimed_at?: string | null
          claimed_by?: string | null
          email: string
        }
        Update: {
          claimed_at?: string | null
          claimed_by?: string | null
          email?: string
        }
        Relationships: []
      }
      artist_styles: {
        Row: {
          artist_id: string
          style_id: string
        }
        Insert: {
          artist_id: string
          style_id: string
        }
        Update: {
          artist_id?: string
          style_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "artist_styles_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artist_styles_style_id_fkey"
            columns: ["style_id"]
            isOneToOne: false
            referencedRelation: "tattoo_styles"
            referencedColumns: ["id"]
          },
        ]
      }
      artists: {
        Row: {
          active: boolean
          bio: string
          id: string
          image_url: string | null
          name: string
          slug: string
        }
        Insert: {
          active?: boolean
          bio?: string
          id?: string
          image_url?: string | null
          name: string
          slug: string
        }
        Update: {
          active?: boolean
          bio?: string
          id?: string
          image_url?: string | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      availability_blocks: {
        Row: {
          artist_id: string | null
          ends_at: string
          id: string
          reason: string
          starts_at: string
        }
        Insert: {
          artist_id?: string | null
          ends_at: string
          id?: string
          reason?: string
          starts_at: string
        }
        Update: {
          artist_id?: string | null
          ends_at?: string
          id?: string
          reason?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_blocks_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_day_overrides: {
        Row: {
          artist_id: string
          closed: boolean
          date: string
          duration_minutes: number
          end_time: string
          id: string
          interval_minutes: number
          start_time: string
        }
        Insert: {
          artist_id: string
          closed?: boolean
          date: string
          duration_minutes?: number
          end_time?: string
          id?: string
          interval_minutes?: number
          start_time?: string
        }
        Update: {
          artist_id?: string
          closed?: boolean
          date?: string
          duration_minutes?: number
          end_time?: string
          id?: string
          interval_minutes?: number
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_day_overrides_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_rules: {
        Row: {
          artist_id: string
          duration_minutes: number | null
          end_time: string
          id: string
          interval_minutes: number
          start_time: string
          weekday: number
        }
        Insert: {
          artist_id: string
          duration_minutes?: number | null
          end_time: string
          id?: string
          interval_minutes?: number
          start_time: string
          weekday: number
        }
        Update: {
          artist_id?: string
          duration_minutes?: number | null
          end_time?: string
          id?: string
          interval_minutes?: number
          start_time?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "availability_rules_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_events: {
        Row: {
          actor_id: string | null
          booking_id: string
          created_at: string
          event: string
          id: string
        }
        Insert: {
          actor_id?: string | null
          booking_id: string
          created_at?: string
          event: string
          id?: string
        }
        Update: {
          actor_id?: string | null
          booking_id?: string
          created_at?: string
          event?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          adult_confirmed: boolean
          artist_id: string
          body_area: string
          code: string
          created_at: string
          email: string
          ends_at: string
          hold_until: string | null
          id: string
          idea: string
          internal_notes: string
          name: string
          privacy_accepted: boolean
          quiz_answers: Json
          reference_path: string | null
          size: string
          starts_at: string
          status: string
          style_id: string
          whatsapp: string
        }
        Insert: {
          adult_confirmed: boolean
          artist_id: string
          body_area?: string
          code?: string
          created_at?: string
          email: string
          ends_at: string
          hold_until?: string | null
          id?: string
          idea: string
          internal_notes?: string
          name: string
          privacy_accepted: boolean
          quiz_answers?: Json
          reference_path?: string | null
          size?: string
          starts_at: string
          status?: string
          style_id: string
          whatsapp: string
        }
        Update: {
          adult_confirmed?: boolean
          artist_id?: string
          body_area?: string
          code?: string
          created_at?: string
          email?: string
          ends_at?: string
          hold_until?: string | null
          id?: string
          idea?: string
          internal_notes?: string
          name?: string
          privacy_accepted?: boolean
          quiz_answers?: Json
          reference_path?: string | null
          size?: string
          starts_at?: string
          status?: string
          style_id?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_style_id_fkey"
            columns: ["style_id"]
            isOneToOne: false
            referencedRelation: "tattoo_styles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_items: {
        Row: {
          alt: string
          artist_id: string | null
          created_at: string
          id: string
          image_url: string
          published: boolean
          style_id: string | null
          title: string
        }
        Insert: {
          alt: string
          artist_id?: string | null
          created_at?: string
          id?: string
          image_url: string
          published?: boolean
          style_id?: string | null
          title?: string
        }
        Update: {
          alt?: string
          artist_id?: string | null
          created_at?: string
          id?: string
          image_url?: string
          published?: boolean
          style_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_items_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_items_style_id_fkey"
            columns: ["style_id"]
            isOneToOne: false
            referencedRelation: "tattoo_styles"
            referencedColumns: ["id"]
          },
        ]
      }
      request_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          body: string
          created_at: string
          id: string
          name: string
          published: boolean
          rating: number
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          name: string
          published?: boolean
          rating?: number
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          name?: string
          published?: boolean
          rating?: number
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          about_image_url: string | null
          address: string
          auto_confirm: boolean
          booking_horizon_days: number
          description: string
          hero_image_url: string | null
          id: number
          instagram: string
          minimum_notice_hours: number
          pending_hold_hours: number
          studio_name: string
          whatsapp: string
        }
        Insert: {
          about_image_url?: string | null
          address?: string
          auto_confirm?: boolean
          booking_horizon_days?: number
          description?: string
          hero_image_url?: string | null
          id?: number
          instagram?: string
          minimum_notice_hours?: number
          pending_hold_hours?: number
          studio_name?: string
          whatsapp?: string
        }
        Update: {
          about_image_url?: string | null
          address?: string
          auto_confirm?: boolean
          booking_horizon_days?: number
          description?: string
          hero_image_url?: string | null
          id?: number
          instagram?: string
          minimum_notice_hours?: number
          pending_hold_hours?: number
          studio_name?: string
          whatsapp?: string
        }
        Relationships: []
      }
      tattoo_styles: {
        Row: {
          alt: string
          description: string
          id: string
          image_url: string | null
          name: string
          slug: string
        }
        Insert: {
          alt?: string
          description?: string
          id?: string
          image_url?: string | null
          name: string
          slug: string
        }
        Update: {
          alt?: string
          description?: string
          id?: string
          image_url?: string | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_update_booking: {
        Args: { p_id: string; p_values: Json }
        Returns: undefined
      }
      available_slots: {
        Args: { p_artist: string; p_from: string; p_to: string }
        Returns: {
          ends_at: string
          starts_at: string
        }[]
      }
      check_request_limit: {
        Args: { p_key: string; p_max: number }
        Returns: boolean
      }
      create_booking: { Args: { p_data: Json }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lookup_booking: {
        Args: { p_code: string; p_email: string }
        Returns: Json
      }
      schedule_candidates: {
        Args: { p_artist: string; p_from: string; p_to: string }
        Returns: {
          ends_at: string
          starts_at: string
        }[]
      }
      set_artist_styles: {
        Args: { p_artist: string; p_styles: string[] }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
