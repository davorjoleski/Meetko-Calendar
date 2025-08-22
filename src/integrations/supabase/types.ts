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
      action_point_comments: {
        Row: {
          action_point_id: string
          comment: string
          created_at: string | null
          id: string
          is_internal: boolean | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          action_point_id: string
          comment: string
          created_at?: string | null
          id?: string
          is_internal?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          action_point_id?: string
          comment?: string
          created_at?: string | null
          id?: string
          is_internal?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "action_point_comments_action_point_id_fkey"
            columns: ["action_point_id"]
            isOneToOne: false
            referencedRelation: "action_points"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_point_comments_action_point_id_fkey"
            columns: ["action_point_id"]
            isOneToOne: false
            referencedRelation: "action_points_with_details"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_point_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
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
            foreignKeyName: "action_point_status_history_action_point_id_fkey"
            columns: ["action_point_id"]
            isOneToOne: false
            referencedRelation: "action_points_with_details"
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
          owner_id: string | null
          priority: Database["public"]["Enums"]["priority_level"] | null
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
          owner_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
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
          owner_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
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
            foreignKeyName: "action_points_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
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
      meetings: {
        Row: {
          agenda: string | null
          archived: boolean | null
          archived_at: string | null
          archived_by: string | null
          created_at: string | null
          date: string
          employee_id: string
          followups: Json | null
          google_calendar_event_id: string | null
          id: string
          manager_id: string
          meeting_category: string | null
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
          agenda?: string | null
          archived?: boolean | null
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string | null
          date: string
          employee_id: string
          followups?: Json | null
          google_calendar_event_id?: string | null
          id?: string
          manager_id: string
          meeting_category?: string | null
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
          agenda?: string | null
          archived?: boolean | null
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string | null
          date?: string
          employee_id?: string
          followups?: Json | null
          google_calendar_event_id?: string | null
          id?: string
          manager_id?: string
          meeting_category?: string | null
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
          completed_meeting_id: string | null
          created_at: string | null
          employee_id: string
          google_calendar_event_id: string | null
          id: string
          manager_id: string
          meeting_category: string | null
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
          meeting_category?: string | null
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
          meeting_category?: string | null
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
      action_points_with_details: {
        Row: {
          assigned_by_email: string | null
          assigned_by_id: string | null
          assigned_by_name: string | null
          blocks_action_ids: string[] | null
          cancelled_at: string | null
          comment_count: number | null
          comments: string | null
          completed_at: string | null
          completion_percentage: number | null
          created_at: string | null
          created_by_email: string | null
          created_by_id: string | null
          created_by_name: string | null
          days_until_due: number | null
          depends_on_action_ids: string[] | null
          description: string | null
          due_date: string | null
          employee_department: string | null
          employee_name: string | null
          estimated_hours: number | null
          id: string | null
          impacted_participants: Json | null
          is_overdue: boolean | null
          last_updated_by_id: string | null
          meeting_date: string | null
          meeting_id: string | null
          meeting_summary: string | null
          owner_email: string | null
          owner_id: string | null
          owner_name: string | null
          priority: Database["public"]["Enums"]["priority_level"] | null
          status: Database["public"]["Enums"]["action_point_status"] | null
          tags: Json | null
          title: string | null
          updated_at: string | null
          urgency: Database["public"]["Enums"]["priority_level"] | null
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
            foreignKeyName: "action_points_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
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

// Action Points type aliases
export type ActionPoint = Database['public']['Tables']['action_points']['Row']
export type ActionPointInsert = Database['public']['Tables']['action_points']['Insert']
export type ActionPointUpdate = Database['public']['Tables']['action_points']['Update']
export type ActionPointStatus = Database['public']['Enums']['action_point_status']
export type PriorityLevel = Database['public']['Enums']['priority_level']

// Action Point Comments type aliases
export type ActionPointComment = Database['public']['Tables']['action_point_comments']['Row']
export type ActionPointCommentInsert = Database['public']['Tables']['action_point_comments']['Insert']
export type ActionPointCommentUpdate = Database['public']['Tables']['action_point_comments']['Update']

// Action Point Comment with user relation
export interface ActionPointCommentWithUser extends ActionPointComment {
  user?: {
    id: string
    email: string
    full_name?: string
    avatar_url?: string
  }
}

// Action Point with relations - used for queries with joins
export interface ActionPointWithRelations extends ActionPoint {
  meeting?: {
    id?: string
    summary?: string
    date?: string
    agenda?: string
    meeting_type?: string
    meeting_category?: string
    organizer?: {
      id?: string
      email?: string
      full_name?: string
    }
    participant?: {
      id?: string
      first_name?: string
      last_name?: string
      email?: string
      department?: string
    }
  }
  owner?: {
    id: string
    email: string
    full_name?: string
  }
  assigned_by?: {
    id: string
    email: string
    full_name?: string
  }
  created_by?: {
    id: string
    email: string
    full_name?: string
  }
  last_updated_by?: {
    id: string
    email: string
    full_name?: string
  }
  action_point_comments?: Array<{
    id: string
    comment: string
    created_at: string
    user: {
      id: string
      email: string
      full_name?: string
    }
  }>
  action_point_status_history?: Array<{
    id: string
    from_status: ActionPointStatus | null
    to_status: ActionPointStatus
    changed_at: string
    changed_by: {
      id: string
      email: string
      full_name?: string
    }
  }>
}