export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      ai_conversations: {
        Row: {
          answer: string
          created_at: string
          id: string
          question: string
          updated_at: string
          user_id: string
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          question: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          question?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_timeline_events: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          employee_id: string
          event_date: string
          event_type: string
          id: string
          related_person_name: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          employee_id: string
          event_date: string
          event_type: string
          id?: string
          related_person_name?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          employee_id?: string
          event_date?: string
          event_type?: string
          id?: string
          related_person_name?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_timeline_events_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          birth_date: string | null
          city: string | null
          country: string | null
          created_at: string | null
          dedicated_people_developer: string | null
          department: string | null
          email: string | null
          first_name: string
          gender: string | null
          google_calendar_email: string | null
          hire_date: string | null
          id: string
          last_name: string | null
          manager_user_id: string | null
          position: string | null
          slack_user_id: string | null
          slack_workspace_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          birth_date?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          dedicated_people_developer?: string | null
          department?: string | null
          email?: string | null
          first_name: string
          gender?: string | null
          google_calendar_email?: string | null
          hire_date?: string | null
          id?: string
          last_name?: string | null
          manager_user_id?: string | null
          position?: string | null
          slack_user_id?: string | null
          slack_workspace_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          birth_date?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          dedicated_people_developer?: string | null
          department?: string | null
          email?: string | null
          first_name?: string
          gender?: string | null
          google_calendar_email?: string | null
          hire_date?: string | null
          id?: string
          last_name?: string | null
          manager_user_id?: string | null
          position?: string | null
          slack_user_id?: string | null
          slack_workspace_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_dedicated_people_developer_fkey"
            columns: ["dedicated_people_developer"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_manager_user_id_fkey"
            columns: ["manager_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      meetings: {
        Row: {
          action_points: Json | null
          agenda: string | null
          created_at: string | null
          date: string
          employee_id: string
          followups: Json | null
          google_calendar_event_id: string | null
          id: string
          manager_id: string
          meeting_type: string | null
          mood_score: number | null
          personal_message: string | null
          scheduled_meeting_id: string | null
          status: string | null
          status_reason: string | null
          summary: string | null
          updated_at: string | null
        }
        Insert: {
          action_points?: Json | null
          agenda?: string | null
          created_at?: string | null
          date: string
          employee_id: string
          followups?: Json | null
          google_calendar_event_id?: string | null
          id?: string
          manager_id: string
          meeting_type?: string | null
          mood_score?: number | null
          personal_message?: string | null
          scheduled_meeting_id?: string | null
          status?: string | null
          status_reason?: string | null
          summary?: string | null
          updated_at?: string | null
        }
        Update: {
          action_points?: Json | null
          agenda?: string | null
          created_at?: string | null
          date?: string
          employee_id?: string
          followups?: Json | null
          google_calendar_event_id?: string | null
          id?: string
          manager_id?: string
          meeting_type?: string | null
          mood_score?: number | null
          personal_message?: string | null
          scheduled_meeting_id?: string | null
          status?: string | null
          status_reason?: string | null
          summary?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meetings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meetings_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meetings_scheduled_meeting_id_fkey"
            columns: ["scheduled_meeting_id"]
            isOneToOne: false
            referencedRelation: "scheduled_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_meetings: {
        Row: {
          agenda: string | null
          completed_meeting_id: string | null
          created_at: string | null
          employee_id: string
          google_calendar_event_id: string | null
          id: string
          manager_id: string
          meeting_type: string | null
          notes: string | null
          reminder_date: string | null
          reminder_sent: boolean | null
          scheduled_date: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          agenda?: string | null
          completed_meeting_id?: string | null
          created_at?: string | null
          employee_id: string
          google_calendar_event_id?: string | null
          id?: string
          manager_id: string
          meeting_type?: string | null
          notes?: string | null
          reminder_date?: string | null
          reminder_sent?: boolean | null
          scheduled_date: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          agenda?: string | null
          completed_meeting_id?: string | null
          created_at?: string | null
          employee_id?: string
          google_calendar_event_id?: string | null
          id?: string
          manager_id?: string
          meeting_type?: string | null
          notes?: string | null
          reminder_date?: string | null
          reminder_sent?: boolean | null
          scheduled_date?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_meetings_completed_meeting_id_fkey"
            columns: ["completed_meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_meetings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_meetings_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          dashboard_layout: string | null
          department: string | null
          email: string
          full_name: string | null
          google_calendar_access_token: string | null
          google_calendar_email: string | null
          google_calendar_refresh_token: string | null
          google_calendar_token_expires_at: string | null
          id: string
          notification_settings: Json | null
          password: string
          phone: string | null
          position: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          slack_user_id: string | null
          slack_workspace_id: string | null
          status: string | null
          theme_preference: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          dashboard_layout?: string | null
          department?: string | null
          email: string
          full_name?: string | null
          google_calendar_access_token?: string | null
          google_calendar_email?: string | null
          google_calendar_refresh_token?: string | null
          google_calendar_token_expires_at?: string | null
          id: string
          notification_settings?: Json | null
          password: string
          phone?: string | null
          position?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          slack_user_id?: string | null
          slack_workspace_id?: string | null
          status?: string | null
          theme_preference?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          dashboard_layout?: string | null
          department?: string | null
          email?: string
          full_name?: string | null
          google_calendar_access_token?: string | null
          google_calendar_email?: string | null
          google_calendar_refresh_token?: string | null
          google_calendar_token_expires_at?: string | null
          id?: string
          notification_settings?: Json | null
          password?: string
          phone?: string | null
          position?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          slack_user_id?: string | null
          slack_workspace_id?: string | null
          status?: string | null
          theme_preference?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      rls_policy_summary: {
        Row: {
          policy_count: number | null
          table_name: string | null
        }
        Relationships: []
      }
      unified_meetings: {
        Row: {
          action_points: Json | null
          agenda: string | null
          completed_meeting_id: string | null
          created_at: string | null
          date: string | null
          employee_id: string | null
          followups: Json | null
          id: string | null
          manager_id: string | null
          meeting_type: string | null
          mood_score: number | null
          scheduled_date: string | null
          status: string | null
          summary: string | null
          updated_at: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      bulk_insert_employees: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bulk_insert_employees_batch2: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bulk_insert_employees_batch3: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bulk_insert_employees_batch4: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bulk_insert_employees_batch5: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bulk_insert_employees_batch6: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bulk_insert_employees_batch7: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      bulk_insert_employees_batch8: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_be_manager: {
        Args: { user_id: string }
        Returns: boolean
      }
      can_manage_relationships: {
        Args: { user_id: string }
        Returns: boolean
      }
      get_employee_relationships: {
        Args: { p_employee_id: string }
        Returns: {
          id: string
          manager_id: string
          employee_id: string
          relationship_type: Database["public"]["Enums"]["relationship_type"]
          created_at: string
          updated_at: string
          manager_name: string
          manager_email: string
          manager_role: string
        }[]
      }
      insert_employee: {
        Args: {
          p_employee_id: string
          p_full_name: string
          p_email: string
          p_department: string
          p_position: string
          p_phone: string
          p_hire_date: string
          p_birth_date: string
          p_gender: string
          p_address: string
          p_city: string
          p_country: string
          p_postal_code: string
          p_emergency_contact_name: string
          p_emergency_contact_phone: string
          p_emergency_contact_relationship: string
        }
        Returns: string
      }
    }
    Enums: {
      action_item_status: "pending" | "completed" | "overdue"
      relationship_type: "direct_manager" | "people_developer"
      user_role:
        | "people_developer"
        | "people_manager"
        | "general_manager"
        | "employee"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      action_item_status: ["pending", "completed", "overdue"],
      relationship_type: ["direct_manager", "people_developer"],
      user_role: [
        "people_developer",
        "people_manager",
        "general_manager",
        "employee",
      ],
    },
  },
} as const
