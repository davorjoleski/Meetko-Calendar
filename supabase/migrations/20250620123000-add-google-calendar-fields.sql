-- Add Google Calendar integration fields to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_calendar_access_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_calendar_refresh_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_calendar_email TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_calendar_token_expires_at TIMESTAMP WITH TIME ZONE;

-- Add Google Calendar integration fields to employees table  
ALTER TABLE employees ADD COLUMN IF NOT EXISTS google_calendar_email TEXT;

-- Add Google Calendar event ID to scheduled_meetings table for syncing
ALTER TABLE scheduled_meetings ADD COLUMN IF NOT EXISTS google_calendar_event_id TEXT;

-- Add Google Calendar event ID to meetings table for completed meetings
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS google_calendar_event_id TEXT;

-- Add comments
COMMENT ON COLUMN users.google_calendar_access_token IS 'Google Calendar OAuth access token for API calls';
COMMENT ON COLUMN users.google_calendar_refresh_token IS 'Google Calendar OAuth refresh token for renewing access';
COMMENT ON COLUMN users.google_calendar_email IS 'Google Calendar email associated with the account';
COMMENT ON COLUMN users.google_calendar_token_expires_at IS 'When the access token expires';
COMMENT ON COLUMN employees.google_calendar_email IS 'Employee Google Calendar email for meeting invitations';
COMMENT ON COLUMN scheduled_meetings.google_calendar_event_id IS 'Google Calendar event ID for syncing';
COMMENT ON COLUMN meetings.google_calendar_event_id IS 'Google Calendar event ID for completed meetings'; 