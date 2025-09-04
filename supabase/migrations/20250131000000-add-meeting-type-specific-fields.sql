-- Migration: Add Meeting Type Specific Fields to scheduled_meetings and meetings tables
-- Created: 2025-01-31
-- Description: Adds dedicated columns for different meeting types (Training, Performance Evaluation, Company Event, Generic)
--              Uses denormalization approach - not all fields will be used for every meeting type

-- Add new columns to scheduled_meetings table
ALTER TABLE scheduled_meetings 
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS description TEXT,

-- Training specific fields
ADD COLUMN IF NOT EXISTS training_topic TEXT,
ADD COLUMN IF NOT EXISTS learning_objectives TEXT,
ADD COLUMN IF NOT EXISTS certification_required BOOLEAN DEFAULT FALSE,

-- Performance Evaluation specific fields  
ADD COLUMN IF NOT EXISTS evaluation_period TEXT,

-- Company Event specific fields
ADD COLUMN IF NOT EXISTS event_type TEXT,
ADD COLUMN IF NOT EXISTS event_location TEXT,
ADD COLUMN IF NOT EXISTS attendance_required BOOLEAN DEFAULT FALSE,

-- Generic Meeting specific fields
ADD COLUMN IF NOT EXISTS meeting_objectives TEXT,
ADD COLUMN IF NOT EXISTS expected_outcomes TEXT;

-- Add new columns to meetings table (for completed meetings)
ALTER TABLE meetings 
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS description TEXT,

-- Training specific fields
ADD COLUMN IF NOT EXISTS training_topic TEXT,
ADD COLUMN IF NOT EXISTS learning_objectives TEXT,
ADD COLUMN IF NOT EXISTS certification_required BOOLEAN DEFAULT FALSE,

-- Performance Evaluation specific fields
ADD COLUMN IF NOT EXISTS evaluation_period TEXT,

-- Company Event specific fields
ADD COLUMN IF NOT EXISTS event_type TEXT,
ADD COLUMN IF NOT EXISTS event_location TEXT,
ADD COLUMN IF NOT EXISTS attendance_required BOOLEAN DEFAULT FALSE,

-- Generic Meeting specific fields
ADD COLUMN IF NOT EXISTS meeting_objectives TEXT,
ADD COLUMN IF NOT EXISTS expected_outcomes TEXT;

-- Add comments for documentation
COMMENT ON COLUMN scheduled_meetings.title IS 'Meeting title - used by all meeting types';
COMMENT ON COLUMN scheduled_meetings.description IS 'Additional meeting description/preparation notes';
COMMENT ON COLUMN scheduled_meetings.training_topic IS 'Training topic (Training meetings only)';
COMMENT ON COLUMN scheduled_meetings.learning_objectives IS 'Learning objectives for training (Training meetings only)';
COMMENT ON COLUMN scheduled_meetings.certification_required IS 'Whether certification is required (Training meetings only)';
COMMENT ON COLUMN scheduled_meetings.evaluation_period IS 'Performance evaluation period (Performance Evaluation meetings only)';
COMMENT ON COLUMN scheduled_meetings.event_type IS 'Type of company event (Company Event meetings only)';
COMMENT ON COLUMN scheduled_meetings.event_location IS 'Specific event venue/location (Company Event meetings only)';
COMMENT ON COLUMN scheduled_meetings.attendance_required IS 'Whether attendance is mandatory (Company Event meetings only)';
COMMENT ON COLUMN scheduled_meetings.meeting_objectives IS 'Meeting objectives (Generic meetings only)';
COMMENT ON COLUMN scheduled_meetings.expected_outcomes IS 'Expected meeting outcomes (Generic meetings only)';

COMMENT ON COLUMN meetings.title IS 'Meeting title - used by all meeting types';
COMMENT ON COLUMN meetings.description IS 'Additional meeting description/notes';
COMMENT ON COLUMN meetings.training_topic IS 'Training topic (Training meetings only)';
COMMENT ON COLUMN meetings.learning_objectives IS 'Learning objectives for training (Training meetings only)';
COMMENT ON COLUMN meetings.certification_required IS 'Whether certification is required (Training meetings only)';
COMMENT ON COLUMN meetings.evaluation_period IS 'Performance evaluation period (Performance Evaluation meetings only)';
COMMENT ON COLUMN meetings.event_type IS 'Type of company event (Company Event meetings only)';
COMMENT ON COLUMN meetings.event_location IS 'Specific event venue/location (Company Event meetings only)';
COMMENT ON COLUMN meetings.attendance_required IS 'Whether attendance is mandatory (Company Event meetings only)';
COMMENT ON COLUMN meetings.meeting_objectives IS 'Meeting objectives (Generic meetings only)';
COMMENT ON COLUMN meetings.expected_outcomes IS 'Expected meeting outcomes (Generic meetings only)';

-- Create indexes for commonly queried fields
CREATE INDEX IF NOT EXISTS idx_scheduled_meetings_training_topic ON scheduled_meetings(training_topic) WHERE training_topic IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_scheduled_meetings_event_type ON scheduled_meetings(event_type) WHERE event_type IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_scheduled_meetings_evaluation_period ON scheduled_meetings(evaluation_period) WHERE evaluation_period IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_scheduled_meetings_certification_required ON scheduled_meetings(certification_required) WHERE certification_required = TRUE;

CREATE INDEX IF NOT EXISTS idx_meetings_training_topic ON meetings(training_topic) WHERE training_topic IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_meetings_event_type ON meetings(event_type) WHERE event_type IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_meetings_evaluation_period ON meetings(evaluation_period) WHERE evaluation_period IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_meetings_certification_required ON meetings(certification_required) WHERE certification_required = TRUE;
