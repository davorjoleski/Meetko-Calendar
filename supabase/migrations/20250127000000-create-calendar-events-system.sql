-- Migration: Create Google Calendar Events System with Importance Flags
-- Created: 2025-01-27
-- Description: Adds calendar_events table and recurring_event_groups table for storing
--              Google Calendar events with custom importance flags and recurring event logic

-- Create the importance enum type
CREATE TYPE importance_type AS ENUM ('internal', 'client', 'sales', 'personal', 'informative');

-- Create the main calendar_events table
CREATE TABLE calendar_events (
    -- Primary key and foreign keys
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Google Calendar specific fields
    google_event_id VARCHAR(255) NOT NULL, -- Google Calendar event ID
    google_calendar_id VARCHAR(255) DEFAULT 'primary', -- Which calendar (primary/secondary)
    
    -- Event metadata from Google Calendar
    summary VARCHAR(255) NOT NULL, -- Event title
    description TEXT, -- Event description
    location VARCHAR(500), -- Event location
    html_link TEXT, -- Direct link to Google Calendar event
    
    -- Event timing (handles both dateTime and all-day events)
    start_datetime TIMESTAMPTZ, -- For timed events
    end_datetime TIMESTAMPTZ, -- For timed events  
    start_date DATE, -- For all-day events
    end_date DATE, -- For all-day events
    timezone VARCHAR(100), -- Event timezone
    
    -- Event status and type
    status VARCHAR(50) DEFAULT 'confirmed', -- confirmed, tentative, cancelled
    event_type VARCHAR(50) DEFAULT 'default', -- default, out_of_office, working_location, etc.
    visibility VARCHAR(50) DEFAULT 'default', -- default, public, private, confidential
    
    -- Attendees (JSON array for flexibility)
    attendees JSONB DEFAULT '[]', -- Array of attendee objects
    organizer JSONB, -- Organizer information
    
    -- Recurrence information
    recurring_event_id VARCHAR(255), -- Google's recurring event master ID
    recurrence_rule TEXT, -- RRULE for recurring events
    is_recurring BOOLEAN DEFAULT FALSE,
    
    -- Custom importance system
    importance_flag importance_type, -- ENUM: internal, client, sales, personal, informative
    importance_set_at TIMESTAMPTZ, -- When importance was set
    importance_set_by UUID REFERENCES users(id), -- Who set the importance
    
    -- Sync and tracking
    google_created_at TIMESTAMPTZ, -- When created in Google Calendar
    google_updated_at TIMESTAMPTZ, -- Last updated in Google Calendar
    last_synced_at TIMESTAMPTZ DEFAULT now(), -- Last sync from Google Calendar
    sync_status VARCHAR(50) DEFAULT 'synced', -- synced, pending, error
    
    -- Internal tracking
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    -- Constraints
    UNIQUE(user_id, google_event_id), -- Prevent duplicate events per user
    CHECK ((start_datetime IS NOT NULL AND end_datetime IS NOT NULL) OR 
           (start_date IS NOT NULL AND end_date IS NOT NULL)), -- Either datetime or date must be set
    CHECK (end_datetime > start_datetime OR end_date >= start_date) -- End must be after start
);

-- Create recurring event groups table for importance inheritance
CREATE TABLE recurring_event_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    google_recurring_event_id VARCHAR(255) NOT NULL, -- Google's master recurring event ID
    
    -- Group-wide settings
    master_importance_flag importance_type, -- Applied to all instances
    importance_set_at TIMESTAMPTZ DEFAULT now(),
    importance_set_by UUID REFERENCES users(id),
    
    -- Metadata
    event_summary VARCHAR(255), -- Title of the recurring series
    recurrence_rule TEXT, -- RRULE pattern
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(user_id, google_recurring_event_id)
);

-- Create performance indexes
CREATE INDEX idx_calendar_events_user_id ON calendar_events(user_id);
CREATE INDEX idx_calendar_events_google_event_id ON calendar_events(google_event_id);
CREATE INDEX idx_calendar_events_start_datetime ON calendar_events(start_datetime);
CREATE INDEX idx_calendar_events_start_date ON calendar_events(start_date);
CREATE INDEX idx_calendar_events_recurring_event_id ON calendar_events(recurring_event_id);
CREATE INDEX idx_calendar_events_importance_flag ON calendar_events(importance_flag);
CREATE INDEX idx_calendar_events_sync_status ON calendar_events(sync_status);
CREATE INDEX idx_calendar_events_user_date_range ON calendar_events(user_id, start_datetime, end_datetime);

-- Indexes for recurring events
CREATE INDEX idx_recurring_event_groups_user_id ON recurring_event_groups(user_id);
CREATE INDEX idx_recurring_event_groups_google_id ON recurring_event_groups(google_recurring_event_id);

-- Function to get effective importance for an event
CREATE OR REPLACE FUNCTION get_event_importance(event_row calendar_events)
RETURNS importance_type AS $$
BEGIN
    -- If event has direct importance set, use it
    IF event_row.importance_flag IS NOT NULL THEN
        RETURN event_row.importance_flag;
    END IF;
    
    -- If it's part of a recurring series, use group importance
    IF event_row.recurring_event_id IS NOT NULL THEN
        RETURN (
            SELECT master_importance_flag 
            FROM recurring_event_groups 
            WHERE user_id = event_row.user_id 
            AND google_recurring_event_id = event_row.recurring_event_id
        );
    END IF;
    
    -- Default to NULL if no importance set
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Auto-update timestamps function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_calendar_events_updated_at 
    BEFORE UPDATE ON calendar_events 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recurring_event_groups_updated_at 
    BEFORE UPDATE ON recurring_event_groups 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS (Row Level Security)
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_event_groups ENABLE ROW LEVEL SECURITY;

-- RLS Policies for calendar_events
CREATE POLICY "Users can only see their own calendar events" ON calendar_events
    FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for recurring_event_groups  
CREATE POLICY "Users can only see their own recurring event groups" ON recurring_event_groups
    FOR ALL USING (auth.uid() = user_id);

-- Add comments for documentation
COMMENT ON TABLE calendar_events IS 'Stores Google Calendar events with custom importance flags and sync status';
COMMENT ON TABLE recurring_event_groups IS 'Manages importance flag inheritance for recurring calendar events';

COMMENT ON COLUMN calendar_events.google_event_id IS 'Unique identifier from Google Calendar API';
COMMENT ON COLUMN calendar_events.recurring_event_id IS 'Google Calendar recurring event master ID for grouping instances';
COMMENT ON COLUMN calendar_events.importance_flag IS 'Custom user-defined importance level for categorizing events';
COMMENT ON COLUMN calendar_events.attendees IS 'JSON array of attendee objects with email, displayName, and responseStatus';
COMMENT ON COLUMN calendar_events.organizer IS 'JSON object with organizer email and displayName';
COMMENT ON COLUMN calendar_events.last_synced_at IS 'Timestamp of last successful sync from Google Calendar API';

COMMENT ON COLUMN recurring_event_groups.master_importance_flag IS 'Importance flag that applies to all instances of this recurring event';
COMMENT ON COLUMN recurring_event_groups.google_recurring_event_id IS 'Master recurring event ID from Google Calendar for grouping all instances';
