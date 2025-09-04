-- Migration: Add display_order column to meeting_types table
-- Purpose: Enable custom ordering of meeting types in UI components
-- Created: 2025-01-31
-- Environment: Production (apply after Dev testing)

-- Add order column to meeting_types table
ALTER TABLE meeting_types 
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 999;

-- Set logical order values for existing meeting types
-- 1:1 Meeting should be first (most common)
UPDATE meeting_types 
SET display_order = 1 
WHERE name = '1:1 Meeting';

-- Performance Evaluation second
UPDATE meeting_types 
SET display_order = 2 
WHERE name = 'Performance Evaluation';

-- Training third
UPDATE meeting_types 
SET display_order = 3 
WHERE name = 'Training';

-- Company Event fourth
UPDATE meeting_types 
SET display_order = 4 
WHERE name = 'Company Event';

-- Alignment fifth
UPDATE meeting_types 
SET display_order = 5 
WHERE name = 'Alignment';

-- Recurring Daily sixth
UPDATE meeting_types 
SET display_order = 6 
WHERE name = 'Recurring Daily';

-- Accident Meeting seventh
UPDATE meeting_types 
SET display_order = 7 
WHERE name = 'Accident Meeting';

-- Other last
UPDATE meeting_types 
SET display_order = 8 
WHERE name = 'Other';

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_meeting_types_display_order ON meeting_types (display_order);

-- Add comment for documentation
COMMENT ON COLUMN meeting_types.display_order IS 'Numeric order for displaying meeting types in UI (lower numbers appear first)';
