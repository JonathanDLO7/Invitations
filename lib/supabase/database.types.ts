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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      checkins: {
        Row: {
          created_at: string
          created_by: string | null
          event_id: string
          guest_id: string
          id: string
          method: Database["public"]["Enums"]["checkin_method"]
          passes: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          event_id: string
          guest_id: string
          id?: string
          method?: Database["public"]["Enums"]["checkin_method"]
          passes: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          event_id?: string
          guest_id?: string
          id?: string
          method?: Database["public"]["Enums"]["checkin_method"]
          passes?: number
        }
        Relationships: [
          {
            foreignKeyName: "checkins_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkins_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          company: string | null
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      event_members: {
        Row: {
          created_at: string
          event_id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_members_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          ceremony_address: string | null
          ceremony_maps_url: string | null
          ceremony_name: string | null
          ceremony_starts_at: string | null
          client_id: string
          created_at: string
          created_by: string | null
          event_date: string
          event_type: Database["public"]["Enums"]["event_type"]
          host_names: string
          id: string
          reception_address: string | null
          reception_maps_url: string | null
          reception_name: string | null
          reception_starts_at: string | null
          rsvp_deadline: string
          slug: string
          status: Database["public"]["Enums"]["event_status"]
          template_config: NonNullable<Json>
          template_key: string
          timezone: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ceremony_address?: string | null
          ceremony_maps_url?: string | null
          ceremony_name?: string | null
          ceremony_starts_at?: string | null
          client_id: string
          created_at?: string
          created_by?: string | null
          event_date: string
          event_type?: Database["public"]["Enums"]["event_type"]
          host_names: string
          id?: string
          reception_address?: string | null
          reception_maps_url?: string | null
          reception_name?: string | null
          reception_starts_at?: string | null
          rsvp_deadline: string
          slug: string
          status?: Database["public"]["Enums"]["event_status"]
          template_config?: NonNullable<Json>
          template_key: string
          timezone?: string
          title: string
          updated_at?: string
        }
        Update: {
          ceremony_address?: string | null
          ceremony_maps_url?: string | null
          ceremony_name?: string | null
          ceremony_starts_at?: string | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          event_date?: string
          event_type?: Database["public"]["Enums"]["event_type"]
          host_names?: string
          id?: string
          reception_address?: string | null
          reception_maps_url?: string | null
          reception_name?: string | null
          reception_starts_at?: string | null
          rsvp_deadline?: string
          slug?: string
          status?: Database["public"]["Enums"]["event_status"]
          template_config?: NonNullable<Json>
          template_key?: string
          timezone?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_template_key_fkey"
            columns: ["template_key"]
            isOneToOne: false
            referencedRelation: "templates"
            referencedColumns: ["key"]
          },
        ]
      }
      guest_groups: {
        Row: {
          created_at: string
          event_id: string
          id: string
          name: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_groups_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      guests: {
        Row: {
          checked_in_at: string | null
          checked_in_passes: number
          created_at: string
          email: string | null
          event_id: string
          full_name: string
          group_id: string | null
          id: string
          notes: string | null
          passes_confirmed: number
          passes_granted: number
          phone: string | null
          rsvp_at: string | null
          rsvp_status: Database["public"]["Enums"]["rsvp_status"]
          table_name: string | null
          token_encrypted: string | null
          token_hash: string
          token_hint: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checked_in_at?: string | null
          checked_in_passes?: number
          created_at?: string
          email?: string | null
          event_id: string
          full_name: string
          group_id?: string | null
          id?: string
          notes?: string | null
          passes_confirmed?: number
          passes_granted?: number
          phone?: string | null
          rsvp_at?: string | null
          rsvp_status?: Database["public"]["Enums"]["rsvp_status"]
          table_name?: string | null
          token_encrypted?: string | null
          token_hash: string
          token_hint: string
          updated_at?: string
        }
        Update: {
          checked_in_at?: string | null
          checked_in_passes?: number
          created_at?: string
          email?: string | null
          event_id?: string
          full_name?: string
          group_id?: string | null
          id?: string
          notes?: string | null
          passes_confirmed?: number
          passes_granted?: number
          phone?: string | null
          rsvp_at?: string | null
          rsvp_status?: Database["public"]["Enums"]["rsvp_status"]
          table_name?: string | null
          token_encrypted?: string | null
          token_hash?: string
          token_hint?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "guest_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          error: string | null
          event_id: string
          guest_id: string | null
          id: string
          idempotency_key: string | null
          payload: NonNullable<Json>
          provider_id: string | null
          scheduled_at: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
          type: Database["public"]["Enums"]["notification_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          error?: string | null
          event_id: string
          guest_id?: string | null
          id?: string
          idempotency_key?: string | null
          payload?: NonNullable<Json>
          provider_id?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          type: Database["public"]["Enums"]["notification_type"]
          updated_at?: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          error?: string | null
          event_id?: string
          guest_id?: string | null
          id?: string
          idempotency_key?: string | null
          payload?: NonNullable<Json>
          provider_id?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          type?: Database["public"]["Enums"]["notification_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
        ]
      }
      palette_presets: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          palette: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          palette: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          palette?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      templates: {
        Row: {
          created_at: string
          description: string | null
          is_active: boolean
          key: string
          name: string
          preview_url: string | null
          schema: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          is_active?: boolean
          key: string
          name: string
          preview_url?: string | null
          schema?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          description?: string | null
          is_active?: boolean
          key?: string
          name?: string
          preview_url?: string | null
          schema?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_in_guest: {
        Args: {
          p_guest_id: string
          p_method: Database["public"]["Enums"]["checkin_method"]
          p_passes: number
        }
        Returns: Json
      }
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      get_invitation_by_token: { Args: { p_token: string }; Returns: Json }
      has_client_access: {
        Args: { target_client_id: string }
        Returns: boolean
      }
      has_event_access: { Args: { target_event_id: string }; Returns: boolean }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      submit_rsvp: {
        Args: { p_passes: number; p_status: string; p_token: string }
        Returns: Json
      }
      undo_checkin: { Args: { p_checkin_id: string }; Returns: Json }
      update_event_palette: {
        Args: { p_event_id: string; p_palette: Json }
        Returns: undefined
      }
    }
    Enums: {
      checkin_method: "qr" | "manual"
      event_status: "draft" | "active" | "closed"
      event_type: "wedding" | "quince" | "birthday" | "corporate" | "other"
      notification_channel: "email" | "whatsapp"
      notification_status:
        | "queued"
        | "sending"
        | "sent"
        | "failed"
        | "dry_run"
        | "manual"
      notification_type:
        | "invitation"
        | "reminder"
        | "confirmation"
        | "thank_you"
      rsvp_status: "pending" | "confirmed" | "declined"
      user_role: "admin" | "staff" | "cliente"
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
      checkin_method: ["qr", "manual"],
      event_status: ["draft", "active", "closed"],
      event_type: ["wedding", "quince", "birthday", "corporate", "other"],
      notification_channel: ["email", "whatsapp"],
      notification_status: [
        "queued",
        "sending",
        "sent",
        "failed",
        "dry_run",
        "manual",
      ],
      notification_type: [
        "invitation",
        "reminder",
        "confirmation",
        "thank_you",
      ],
      rsvp_status: ["pending", "confirmed", "declined"],
      user_role: ["admin", "staff", "cliente"],
    },
  },
} as const
