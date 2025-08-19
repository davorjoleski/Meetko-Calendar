-- Migration: Migrate Existing Action Points from JSON to Dedicated Table
-- Created: 2025-01-27
-- Description: Moves existing action points from meetings.action_points JSON column 
--              to the new action_points table structure

-- Function to migrate action points from JSON to dedicated table
CREATE OR REPLACE FUNCTION migrate_action_points_from_json()
RETURNS void AS $$
DECLARE
    meeting_record RECORD;
    action_point JSONB;
    action_points_array JSONB;
BEGIN
    -- Loop through all meetings that have action_points
    FOR meeting_record IN 
        SELECT id, manager_id, action_points, date, created_at
        FROM meetings 
        WHERE action_points IS NOT NULL 
        AND action_points != 'null'::jsonb 
        AND action_points != '[]'::jsonb
    LOOP
        -- Parse the action_points JSON
        BEGIN
            -- Handle both array and string formats
            IF jsonb_typeof(meeting_record.action_points) = 'array' THEN
                action_points_array := meeting_record.action_points;
            ELSIF jsonb_typeof(meeting_record.action_points) = 'string' THEN
                action_points_array := to_jsonb(meeting_record.action_points #>> '{}')::jsonb;
            ELSE
                CONTINUE; -- Skip if not a valid format
            END IF;

            -- Loop through each action point in the array
            FOR action_point IN SELECT * FROM jsonb_array_elements(action_points_array)
            LOOP
                -- Insert into action_points table
                INSERT INTO action_points (
                    meeting_id,
                    title,
                    description,
                    owner_id,
                    assigned_by_id,
                    created_by_id,
                    priority,
                    urgency,
                    status,
                    completion_percentage,
                    comments,
                    created_at,
                    completed_at,
                    last_updated_by_id
                ) VALUES (
                    meeting_record.id,
                    -- Use description as title if no title exists, truncate if too long
                    COALESCE(
                        action_point ->> 'title',
                        LEFT(action_point ->> 'description', 255),
                        'Untitled Action Point'
                    ),
                    action_point ->> 'description',
                    -- Try to find owner_id from assignee field or default to manager
                    COALESCE(
                        (action_point ->> 'assignee')::uuid,
                        (action_point ->> 'owner_id')::uuid,
                        meeting_record.manager_id
                    ),
                    meeting_record.manager_id, -- assigned_by_id
                    meeting_record.manager_id, -- created_by_id
                    -- Map priority with fallback
                    CASE 
                        WHEN action_point ->> 'priority' IN ('low', 'medium', 'high', 'critical') 
                        THEN (action_point ->> 'priority')::priority_level
                        ELSE 'medium'::priority_level
                    END,
                    -- Map urgency with fallback
                    CASE 
                        WHEN action_point ->> 'urgency' IN ('low', 'medium', 'high', 'critical') 
                        THEN (action_point ->> 'urgency')::priority_level
                        ELSE 'medium'::priority_level
                    END,
                    -- Map status with fallback
                    CASE 
                        WHEN action_point ->> 'status' IN ('pending', 'in_progress', 'completed', 'cancelled', 'on_hold') 
                        THEN (action_point ->> 'status')::action_point_status
                        ELSE 'pending'::action_point_status
                    END,
                    -- Set completion percentage based on status
                    CASE 
                        WHEN action_point ->> 'status' = 'completed' THEN 100
                        WHEN action_point ->> 'status' = 'in_progress' THEN 50
                        ELSE 0
                    END,
                    COALESCE(action_point ->> 'notes', action_point ->> 'status_of_completion'),
                    -- Use original created_at or meeting date
                    COALESCE(
                        (action_point ->> 'created_at')::timestamptz,
                        meeting_record.date::timestamptz,
                        meeting_record.created_at
                    ),
                    -- Set completed_at if status is completed
                    CASE 
                        WHEN action_point ->> 'status' = 'completed' 
                        THEN COALESCE(
                            (action_point ->> 'completed_at')::timestamptz,
                            meeting_record.created_at
                        )
                        ELSE NULL
                    END,
                    meeting_record.manager_id -- last_updated_by_id
                );
            END LOOP;

        EXCEPTION
            WHEN OTHERS THEN
                -- Log the error and continue with next meeting
                RAISE WARNING 'Failed to migrate action points for meeting %: %', meeting_record.id, SQLERRM;
                CONTINUE;
        END;
    END LOOP;

    -- Log migration results
    RAISE NOTICE 'Action points migration completed. Migrated % action points from % meetings.',
        (SELECT COUNT(*) FROM action_points),
        (SELECT COUNT(DISTINCT meeting_id) FROM action_points);
END;
$$ LANGUAGE plpgsql;

-- Execute the migration
SELECT migrate_action_points_from_json();

-- Drop the migration function (cleanup)
DROP FUNCTION migrate_action_points_from_json();

-- Add RLS policies that were missing from the previous migration
CREATE POLICY "Users can update action point comments they created"
ON action_point_comments FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete action point comments they created"
ON action_point_comments FOR DELETE
USING (auth.uid() = user_id);

-- Create a view for easier querying of action points with related data
CREATE OR REPLACE VIEW action_points_with_details AS
SELECT 
    ap.*,
    m.date as meeting_date,
    m.summary as meeting_summary,
    owner.full_name as owner_name,
    owner.email as owner_email,
    assigned_by.full_name as assigned_by_name,
    assigned_by.email as assigned_by_email,
    created_by.full_name as created_by_name,
    created_by.email as created_by_email,
    e.first_name || ' ' || COALESCE(e.last_name, '') as employee_name,
    e.department as employee_department,
    -- Calculate if overdue
    CASE 
        WHEN ap.due_date IS NOT NULL 
        AND ap.due_date < now() 
        AND ap.status NOT IN ('completed', 'cancelled') 
        THEN true 
        ELSE false 
    END as is_overdue,
    -- Calculate days until due
    CASE 
        WHEN ap.due_date IS NOT NULL 
        THEN EXTRACT(days FROM ap.due_date - now())::integer
        ELSE NULL 
    END as days_until_due,
    -- Count comments
    (SELECT COUNT(*) FROM action_point_comments apc WHERE apc.action_point_id = ap.id) as comment_count
FROM action_points ap
LEFT JOIN meetings m ON ap.meeting_id = m.id
LEFT JOIN employees e ON m.employee_id = e.id
LEFT JOIN users owner ON ap.owner_id = owner.id
LEFT JOIN users assigned_by ON ap.assigned_by_id = assigned_by.id
LEFT JOIN users created_by ON ap.created_by_id = created_by.id;

-- Grant access to the view
GRANT SELECT ON action_points_with_details TO authenticated;

-- Create indexes for better performance on common queries
CREATE INDEX idx_action_points_overdue ON action_points(due_date, status) 
WHERE due_date IS NOT NULL AND status NOT IN ('completed', 'cancelled');

CREATE INDEX idx_action_points_user_involvement ON action_points(owner_id, assigned_by_id, created_by_id);

-- Add comments explaining the migration
COMMENT ON VIEW action_points_with_details IS 'Comprehensive view of action points with related meeting and user information for easier querying';

-- Log final migration statistics
DO $$
DECLARE
    total_migrated INTEGER;
    total_meetings INTEGER;
BEGIN
    SELECT COUNT(*) INTO total_migrated FROM action_points;
    SELECT COUNT(DISTINCT meeting_id) INTO total_meetings FROM action_points;
    
    RAISE NOTICE '=== Action Points Migration Summary ===';
    RAISE NOTICE 'Total action points migrated: %', total_migrated;
    RAISE NOTICE 'Total meetings with action points: %', total_meetings;
    RAISE NOTICE 'Average action points per meeting: %', 
        CASE WHEN total_meetings > 0 THEN ROUND(total_migrated::decimal / total_meetings, 2) ELSE 0 END;
END $$;
