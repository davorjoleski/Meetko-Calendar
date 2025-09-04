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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      action_point_status_history: {
        Row: {
          action_point_id: string
          changed_at: string | null
          changed_by_id: string
          completion_percentage_change: number | null
          from_status: Database["public"]["Enums"]["action_point_status"] | null
          id: string
          reason: string | null
          to_status: Database["public"]["Enums"]["action_point_status"]
        }
        Insert: {
          action_point_id: string
          changed_at?: string | null
          changed_by_id: string
          completion_percentage_change?: number | null
          from_status?:
            | Database["public"]["Enums"]["action_point_status"]
            | null
          id?: string
          reason?: string | null
          to_status: Database["public"]["Enums"]["action_point_status"]
        }
        Update: {
          action_point_id?: string
          changed_at?: string | null
          changed_by_id?: string
          completion_percentage_change?: number | null
          from_status?:
            | Database["public"]["Enums"]["action_point_status"]
            | null
          id?: string
          reason?: string | null
          to_status?: Database["public"]["Enums"]["action_point_status"]
        }
        Relationships: [
          {
            foreignKeyName: "action_point_status_history_action_point_id_fkey"
            columns: ["action_point_id"]
            isOneToOne: false
            referencedRelation: "action_points"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_point_status_history_changed_by_id_fkey"
            columns: ["changed_by_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      action_points: {
        Row: {
          assigned_by_id: string
          blocks_action_ids: string[] | null
          cancelled_at: string | null
          comments: string | null
          completed_at: string | null
          completion_percentage: number | null
          created_at: string | null
          created_by_id: string
          depends_on_action_ids: string[] | null
          description: string | null
          due_date: string | null
          estimated_hours: number | null
          id: string
          impacted_participants: Json | null
          last_updated_by_id: string | null
          meeting_id: string
          original_assigned_by_id: string | null
          owner_id: string | null
          priority: Database["public"]["Enums"]["priority_level"] | null
          reassigned_at: string | null
          reassigned_by_id: string | null
          reassignment_reason: string | null
          status: Database["public"]["Enums"]["action_point_status"] | null
          tags: Json | null
          title: string
          updated_at: string | null
          urgency: Database["public"]["Enums"]["priority_level"] | null
        }
        Insert: {
          assigned_by_id: string
          blocks_action_ids?: string[] | null
          cancelled_at?: string | null
          comments?: string | null
          completed_at?: string | null
          completion_percentage?: number | null
          created_at?: string | null
          created_by_id: string
          depends_on_action_ids?: string[] | null
          description?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          id?: string
          impacted_participants?: Json | null
          last_updated_by_id?: string | null
          meeting_id: string
          original_assigned_by_id?: string | null
          owner_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
          reassigned_at?: string | null
          reassigned_by_id?: string | null
          reassignment_reason?: string | null
          status?: Database["public"]["Enums"]["action_point_status"] | null
          tags?: Json | null
          title: string
          updated_at?: string | null
          urgency?: Database["public"]["Enums"]["priority_level"] | null
        }
        Update: {
          assigned_by_id?: string
          blocks_action_ids?: string[] | null
          cancelled_at?: string | null
          comments?: string | null
          completed_at?: string | null
          completion_percentage?: number | null
          created_at?: string | null
          created_by_id?: string
          depends_on_action_ids?: string[] | null
          description?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          id?: string
          impacted_participants?: Json | null
          last_updated_by_id?: string | null
          meeting_id?: string
          original_assigned_by_id?: string | null
          owner_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
          reassigned_at?: string | null
          reassigned_by_id?: string | null
          reassignment_reason?: string | null
          status?: Database["public"]["Enums"]["action_point_status"] | null
          tags?: Json | null
          title?: string
          updated_at?: string | null
          urgency?: Database["public"]["Enums"]["priority_level"] | null
        }
        Relationships: [
          {
            foreignKeyName: "action_points_assigned_by_id_fkey"
            columns: ["assigned_by_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_points_created_by_id_fkey"
            columns: ["created_by_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_points_last_updated_by_id_fkey"
            columns: ["last_updated_by_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_points_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_points_original_assigned_by_id_fkey"
            columns: ["original_assigned_by_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_points_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_points_reassigned_by_id_fkey"
            columns: ["reassigned_by_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          attendees: Json | null
          created_at: string | null
          description: string | null
          end_date: string | null
          end_datetime: string | null
          event_type: string | null
          google_calendar_id: string | null
          google_created_at: string | null
          google_event_id: string
          google_updated_at: string | null
          html_link: string | null
          id: string
          importance_flag: Database["public"]["Enums"]["importance_type"] | null
          importance_set_at: string | null
          importance_set_by: string | null
          is_recurring: boolean | null
          last_synced_at: string | null
          location: string | null
          organizer: Json | null
          recurrence_rule: string | null
          recurring_event_id: string | null
          start_date: string | null
          start_datetime: string | null
          status: string | null
          summary: string
          sync_status: string | null
          timezone: string | null
          updated_at: string | null
          user_id: string
          visibility: string | null
        }
        Insert: {
          attendees?: Json | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          end_datetime?: string | null
          event_type?: string | null
          google_calendar_id?: string | null
          google_created_at?: string | null
          google_event_id: string
          google_updated_at?: string | null
          html_link?: string | null
          id?: string
          importance_flag?:
            | Database["public"]["Enums"]["importance_type"]
            | null
          importance_set_at?: string | null
          importance_set_by?: string | null
          is_recurring?: boolean | null
          last_synced_at?: string | null
          location?: string | null
          organizer?: Json | null
          recurrence_rule?: string | null
          recurring_event_id?: string | null
          start_date?: string | null
          start_datetime?: string | null
          status?: string | null
          summary: string
          sync_status?: string | null
          timezone?: string | null
          updated_at?: string | null
          user_id: string
          visibility?: string | null
        }
        Update: {
          attendees?: Json | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          end_datetime?: string | null
          event_type?: string | null
          google_calendar_id?: string | null
          google_created_at?: string | null
          google_event_id?: string
          google_updated_at?: string | null
          html_link?: string | null
          id?: string
          importance_flag?:
            | Database["public"]["Enums"]["importance_type"]
            | null
          importance_set_at?: string | null
          importance_set_by?: string | null
          is_recurring?: boolean | null
          last_synced_at?: string | null
          location?: string | null
          organizer?: Json | null
          recurrence_rule?: string | null
          recurring_event_id?: string | null
          start_date?: string | null
          start_datetime?: string | null
          status?: string | null
          summary?: string
          sync_status?: string | null
          timezone?: string | null
          updated_at?: string | null
          user_id?: string
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_importance_set_by_fkey"
            columns: ["importance_set_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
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
      meeting_types: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      meetings: {
        Row: {
          agenda: string | null
          archived: boolean | null
          archived_at: string | null
          archived_by: string | null
          attendance_required: boolean | null
          certification_required: boolean | null
          created_at: string | null
          date: string
          description: string | null
          employee_id: string
          evaluation_period: string | null
          event_location: string | null
          event_type: string | null
          expected_outcomes: string | null
          followups: Json | null
          google_calendar_event_id: string | null
          id: string
          learning_objectives: string | null
          location: Database["public"]["Enums"]["meeting_location"] | null
          manager_id: string
          meeting_location: string | null
          meeting_objectives: string | null
          meeting_type_id: string
          mood_score: number | null
          personal_message: string | null
          scheduled_meeting_id: string | null
          status: string | null
          status_reason: string | null
          summary: string | null
          title: string | null
          training_topic: string | null
          updated_at: string | null
        }
        Insert: {
          agenda?: string | null
          archived?: boolean | null
          archived_at?: string | null
          archived_by?: string | null
          attendance_required?: boolean | null
          certification_required?: boolean | null
          created_at?: string | null
          date: string
          description?: string | null
          employee_id: string
          evaluation_period?: string | null
          event_location?: string | null
          event_type?: string | null
          expected_outcomes?: string | null
          followups?: Json | null
          google_calendar_event_id?: string | null
          id?: string
          learning_objectives?: string | null
          location?: Database["public"]["Enums"]["meeting_location"] | null
          manager_id: string
          meeting_location?: string | null
          meeting_objectives?: string | null
          meeting_type_id: string
          mood_score?: number | null
          personal_message?: string | null
          scheduled_meeting_id?: string | null
          status?: string | null
          status_reason?: string | null
          summary?: string | null
          title?: string | null
          training_topic?: string | null
          updated_at?: string | null
        }
        Update: {
          agenda?: string | null
          archived?: boolean | null
          archived_at?: string | null
          archived_by?: string | null
          attendance_required?: boolean | null
          certification_required?: boolean | null
          created_at?: string | null
          date?: string
          description?: string | null
          employee_id?: string
          evaluation_period?: string | null
          event_location?: string | null
          event_type?: string | null
          expected_outcomes?: string | null
          followups?: Json | null
          google_calendar_event_id?: string | null
          id?: string
          learning_objectives?: string | null
          location?: Database["public"]["Enums"]["meeting_location"] | null
          manager_id?: string
          meeting_location?: string | null
          meeting_objectives?: string | null
          meeting_type_id?: string
          mood_score?: number | null
          personal_message?: string | null
          scheduled_meeting_id?: string | null
          status?: string | null
          status_reason?: string | null
          summary?: string | null
          title?: string | null
          training_topic?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meetings_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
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
            foreignKeyName: "meetings_meeting_type_id_fkey"
            columns: ["meeting_type_id"]
            isOneToOne: false
            referencedRelation: "meeting_types"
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
      recurring_event_groups: {
        Row: {
          created_at: string | null
          event_summary: string | null
          google_recurring_event_id: string
          id: string
          importance_set_at: string | null
          importance_set_by: string | null
          master_importance_flag:
            | Database["public"]["Enums"]["importance_type"]
            | null
          recurrence_rule: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          event_summary?: string | null
          google_recurring_event_id: string
          id?: string
          importance_set_at?: string | null
          importance_set_by?: string | null
          master_importance_flag?:
            | Database["public"]["Enums"]["importance_type"]
            | null
          recurrence_rule?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_summary?: string | null
          google_recurring_event_id?: string
          id?: string
          importance_set_at?: string | null
          importance_set_by?: string | null
          master_importance_flag?:
            | Database["public"]["Enums"]["importance_type"]
            | null
          recurrence_rule?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_event_groups_importance_set_by_fkey"
            columns: ["importance_set_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_event_groups_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_meetings: {
        Row: {
          agenda: string | null
          attendance_required: boolean | null
          certification_required: boolean | null
          completed_meeting_id: string | null
          created_at: string | null
          description: string | null
          employee_id: string
          evaluation_period: string | null
          event_location: string | null
          event_type: string | null
          expected_outcomes: string | null
          google_calendar_event_id: string | null
          id: string
          learning_objectives: string | null
          location: Database["public"]["Enums"]["meeting_location"] | null
          manager_id: string
          meeting_objectives: string | null
          meeting_type_id: string
          notes: string | null
          reminder_date: string | null
          reminder_sent: boolean | null
          scheduled_date: string
          status: string | null
          title: string | null
          training_topic: string | null
          updated_at: string | null
        }
        Insert: {
          agenda?: string | null
          attendance_required?: boolean | null
          certification_required?: boolean | null
          completed_meeting_id?: string | null
          created_at?: string | null
          description?: string | null
          employee_id: string
          evaluation_period?: string | null
          event_location?: string | null
          event_type?: string | null
          expected_outcomes?: string | null
          google_calendar_event_id?: string | null
          id?: string
          learning_objectives?: string | null
          location?: Database["public"]["Enums"]["meeting_location"] | null
          manager_id: string
          meeting_objectives?: string | null
          meeting_type_id: string
          notes?: string | null
          reminder_date?: string | null
          reminder_sent?: boolean | null
          scheduled_date: string
          status?: string | null
          title?: string | null
          training_topic?: string | null
          updated_at?: string | null
        }
        Update: {
          agenda?: string | null
          attendance_required?: boolean | null
          certification_required?: boolean | null
          completed_meeting_id?: string | null
          created_at?: string | null
          description?: string | null
          employee_id?: string
          evaluation_period?: string | null
          event_location?: string | null
          event_type?: string | null
          expected_outcomes?: string | null
          google_calendar_event_id?: string | null
          id?: string
          learning_objectives?: string | null
          location?: Database["public"]["Enums"]["meeting_location"] | null
          manager_id?: string
          meeting_objectives?: string | null
          meeting_type_id?: string
          notes?: string | null
          reminder_date?: string | null
          reminder_sent?: boolean | null
          scheduled_date?: string
          status?: string | null
          title?: string | null
          training_topic?: string | null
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
          {
            foreignKeyName: "scheduled_meetings_meeting_type_id_fkey"
            columns: ["meeting_type_id"]
            isOneToOne: false
            referencedRelation: "meeting_types"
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
      [_ in never]: never
    }
    Functions: {
      bytea_to_text: {
        Args: { data: string }
        Returns: string
      }
      get_event_importance: {
        Args: {
          event_row: Database["public"]["Tables"]["calendar_events"]["Row"]
        }
        Returns: Database["public"]["Enums"]["importance_type"]
      }
      get_user_id_from_employee_id: {
        Args: { employee_uuid: string }
        Returns: string
      }
      http: {
        Args: { request: Database["public"]["CompositeTypes"]["http_request"] }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
      }
      http_delete: {
        Args:
          | { content: string; content_type: string; uri: string }
          | { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
      }
      http_get: {
        Args: { data: Json; uri: string } | { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
      }
      http_head: {
        Args: { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
      }
      http_header: {
        Args: { field: string; value: string }
        Returns: Database["public"]["CompositeTypes"]["http_header"]
      }
      http_list_curlopt: {
        Args: Record<PropertyKey, never>
        Returns: {
          curlopt: string
          value: string
        }[]
      }
      http_patch: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
      }
      http_post: {
        Args:
          | { content: string; content_type: string; uri: string }
          | { data: Json; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
      }
      http_put: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
      }
      http_reset_curlopt: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      http_set_curlopt: {
        Args: { curlopt: string; value: string }
        Returns: boolean
      }
      text_to_bytea: {
        Args: { data: string }
        Returns: string
      }
      urlencode: {
        Args: { data: Json } | { string: string } | { string: string }
        Returns: string
      }
    }
    Enums: {
      action_point_status:
        | "pending"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "on_hold"
      importance_type:
        | "internal"
        | "client"
        | "sales"
        | "personal"
        | "informative"
      meeting_location: "online" | "in_person"
      priority_level: "low" | "medium" | "high" | "critical"
      user_role:
        | "people_developer"
        | "people_manager"
        | "general_manager"
        | "employee"
    }
    CompositeTypes: {
      http_header: {
        field: string | null
        value: string | null
      }
      http_request: {
        method: unknown | null
        uri: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content_type: string | null
        content: string | null
      }
      http_response: {
        status: number | null
        content_type: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content: string | null
      }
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
      action_point_status: [
        "pending",
        "in_progress",
        "completed",
        "cancelled",
        "on_hold",
      ],
      importance_type: [
        "internal",
        "client",
        "sales",
        "personal",
        "informative",
      ],
      meeting_location: ["online", "in_person"],
      priority_level: ["low", "medium", "high", "critical"],
      user_role: [
        "people_developer",
        "people_manager",
        "general_manager",
        "employee",
      ],
    },
  },
} as const

// Re-export existing types that are used in the app
export type User = Tables<'users'>
export type UserInsert = TablesInsert<'users'>
export type UserUpdate = TablesUpdate<'users'>
export type UserRole = Enums<'user_role'>

export type Employee = Tables<'employees'>
export type EmployeeInsert = TablesInsert<'employees'>
export type EmployeeUpdate = TablesUpdate<'employees'>

export type Meeting = Tables<'meetings'>
export type MeetingInsert = TablesInsert<'meetings'>
export type MeetingUpdate = TablesUpdate<'meetings'>
export type MeetingLocation = Enums<'meeting_location'>

export type ScheduledMeeting = Tables<'scheduled_meetings'>
export type ScheduledMeetingInsert = TablesInsert<'scheduled_meetings'>
export type ScheduledMeetingUpdate = TablesUpdate<'scheduled_meetings'>

export type MeetingType = Tables<'meeting_types'>
export type MeetingTypeInsert = TablesInsert<'meeting_types'>
export type MeetingTypeUpdate = TablesUpdate<'meeting_types'>

export type CalendarEvent = Tables<'calendar_events'>
export type CalendarEventInsert = TablesInsert<'calendar_events'>
export type CalendarEventUpdate = TablesUpdate<'calendar_events'>
export type ImportanceType = Enums<'importance_type'>

export type RecurringEventGroup = Tables<'recurring_event_groups'>
export type RecurringEventGroupInsert = TablesInsert<'recurring_event_groups'>
export type RecurringEventGroupUpdate = TablesUpdate<'recurring_event_groups'>

export type EmployeeTimelineEvent = Tables<'employee_timeline_events'>
export type EmployeeTimelineEventInsert = TablesInsert<'employee_timeline_events'>
export type EmployeeTimelineEventUpdate = TablesUpdate<'employee_timeline_events'>

// Meeting with related data
export type MeetingWithRelations = Meeting & {
  employee?: Employee
  manager?: User
  meeting_types?: MeetingType
}

export type ScheduledMeetingWithType = Tables<'scheduled_meetings'> & {
  meeting_types?: MeetingType
}

// Action Points types
export type ActionPoint = Tables<'action_points'>
export type ActionPointInsert = TablesInsert<'action_points'>
export type ActionPointUpdate = TablesUpdate<'action_points'>
export type ActionPointStatus = Enums<'action_point_status'>
export type PriorityLevel = Enums<'priority_level'>

export type ActionPointWithRelations = ActionPoint & {
  meeting?: {
    id: string
    summary?: string | null
    date: string
    agenda?: string | null
    meeting_type_id: string
    meeting_types?: {
      id: string
      name: string
      description?: string | null
    }
    organizer?: {
      id: string
      email: string
      full_name?: string | null
    }
    participant?: {
      id: string
      first_name: string
      last_name?: string | null
      email?: string | null
      department?: string | null
    }
  }
  owner?: Tables<'users'>
  assigned_by?: Tables<'users'>
  created_by?: Tables<'users'>
  last_updated_by?: Tables<'users'>
  original_assigned_by?: Tables<'users'>
  reassigned_by?: Tables<'users'>
  action_point_status_history?: Array<{
    id: string
    action_point_id: string
    from_status?: ActionPointStatus | null
    to_status: ActionPointStatus
    changed_by_id: string
    reason?: string | null
    completion_percentage_change?: number | null
    changed_at?: string | null
    changed_by?: Tables<'users'>
  }>
}

// Employee types
export type Employee = Tables<'employees'>