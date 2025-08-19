-- Migration: Create Action Points System
-- Created: 2025-01-27
-- Description: Creates action_points table with proper tracking, assignment, and management features
--              Replaces JSON-based action points in meetings table with dedicated relational structure

-- Create action point status enum
CREATE TYPE action_point_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled', 'on_hold');

-- Create priority enum
CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high', 'critical');

-- Main action points table
CREATE TABLE action_points (
    -- Primary key and relationships
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    
    -- Core fields
    title VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Assignment and ownership
    owner_id UUID REFERENCES users(id),           -- Who is responsible for completing this
    assigned_by_id UUID NOT NULL REFERENCES users(id), -- Who assigned/created this action point
    
    -- Priority and urgency
    priority priority_level DEFAULT 'medium',
    urgency priority_level DEFAULT 'medium',
    
    -- Deadlines and timing
    due_date TIMESTAMPTZ,
    estimated_hours INTEGER CHECK (estimated_hours > 0),
    
    -- Status tracking
    status action_point_status DEFAULT 'pending',
    completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
    
    -- Additional information
    comments TEXT,
    tags JSONB DEFAULT '[]',                      -- For categorization ["urgent", "client-facing", etc.]
    impacted_participants JSONB DEFAULT '[]',     -- Array of user IDs who are affected by this action
    
    -- Dependencies (stored as arrays for simplicity)
    depends_on_action_ids UUID[],                 -- Action points this depends on
    blocks_action_ids UUID[],                     -- Action points this blocks
    
    -- Audit fields
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    
    -- Metadata
    created_by_id UUID NOT NULL REFERENCES users(id),
    last_updated_by_id UUID REFERENCES users(id),
    
    -- Constraints
    CHECK (
        CASE 
            WHEN status = 'completed' THEN completed_at IS NOT NULL AND completion_percentage = 100
            WHEN status = 'cancelled' THEN cancelled_at IS NOT NULL
            ELSE completed_at IS NULL AND cancelled_at IS NULL
        END
    )
);

-- Comments/updates system for action points
CREATE TABLE action_point_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_point_id UUID NOT NULL REFERENCES action_points(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    comment TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false,            -- Internal comments vs visible to all participants
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Status change history for audit trail
CREATE TABLE action_point_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_point_id UUID NOT NULL REFERENCES action_points(id) ON DELETE CASCADE,
    from_status action_point_status,
    to_status action_point_status NOT NULL,
    changed_by_id UUID NOT NULL REFERENCES users(id),
    reason TEXT,
    completion_percentage_change INTEGER,         -- Track completion percentage changes
    changed_at TIMESTAMPTZ DEFAULT now()
);

-- Create performance indexes
CREATE INDEX idx_action_points_meeting_id ON action_points(meeting_id);
CREATE INDEX idx_action_points_owner_id ON action_points(owner_id);
CREATE INDEX idx_action_points_assigned_by_id ON action_points(assigned_by_id);
CREATE INDEX idx_action_points_status ON action_points(status);
CREATE INDEX idx_action_points_priority ON action_points(priority);
CREATE INDEX idx_action_points_due_date ON action_points(due_date);
CREATE INDEX idx_action_points_created_at ON action_points(created_at);
CREATE INDEX idx_action_points_tags ON action_points USING GIN(tags);

CREATE INDEX idx_action_point_comments_action_point_id ON action_point_comments(action_point_id);
CREATE INDEX idx_action_point_comments_user_id ON action_point_comments(user_id);
CREATE INDEX idx_action_point_comments_created_at ON action_point_comments(created_at);

CREATE INDEX idx_action_point_status_history_action_point_id ON action_point_status_history(action_point_id);
CREATE INDEX idx_action_point_status_history_changed_at ON action_point_status_history(changed_at);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER handle_action_points_updated_at
    BEFORE UPDATE ON action_points
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER handle_action_point_comments_updated_at
    BEFORE UPDATE ON action_point_comments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Add status change trigger to automatically populate history
CREATE OR REPLACE FUNCTION track_action_point_status_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- Only insert if status actually changed
    IF OLD.status IS DISTINCT FROM NEW.status OR OLD.completion_percentage IS DISTINCT FROM NEW.completion_percentage THEN
        INSERT INTO action_point_status_history (
            action_point_id,
            from_status,
            to_status,
            changed_by_id,
            completion_percentage_change
        ) VALUES (
            NEW.id,
            OLD.status,
            NEW.status,
            NEW.last_updated_by_id,
            NEW.completion_percentage - COALESCE(OLD.completion_percentage, 0)
        );
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER track_action_point_status_changes_trigger
    AFTER UPDATE ON action_points
    FOR EACH ROW
    EXECUTE FUNCTION track_action_point_status_changes();

-- Enable Row Level Security
ALTER TABLE action_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE action_point_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE action_point_status_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for action_points
-- Users can view action points if they are:
-- 1. The owner, assignee, or creator
-- 2. In the impacted participants list
-- 3. Have access to the related meeting
CREATE POLICY "Users can view action points they have access to"
ON action_points FOR SELECT
USING (
    auth.uid() = owner_id OR 
    auth.uid() = assigned_by_id OR 
    auth.uid() = created_by_id OR
    auth.uid()::text = ANY(SELECT jsonb_array_elements_text(impacted_participants)) OR
    EXISTS (
        SELECT 1 FROM meetings m 
        WHERE m.id = action_points.meeting_id 
        AND (m.manager_id = auth.uid() OR m.employee_id IN (
            SELECT id FROM employees WHERE manager_user_id = auth.uid()
        ))
    )
);

-- Users can insert action points if they have access to create meetings or are managers
CREATE POLICY "Authenticated users can create action points"
ON action_points FOR INSERT
WITH CHECK (
    auth.role() = 'authenticated' AND
    EXISTS (
        SELECT 1 FROM meetings m 
        WHERE m.id = action_points.meeting_id 
        AND (m.manager_id = auth.uid() OR EXISTS (
            SELECT 1 FROM users u WHERE u.id = auth.uid() 
            AND u.role IN ('people_manager', 'people_developer', 'general_manager')
        ))
    )
);

-- Users can update action points if they are the owner or have management access
CREATE POLICY "Users can update action points they own or manage"
ON action_points FOR UPDATE
USING (
    auth.uid() = owner_id OR 
    auth.uid() = assigned_by_id OR
    EXISTS (
        SELECT 1 FROM meetings m 
        WHERE m.id = action_points.meeting_id 
        AND m.manager_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM users u WHERE u.id = auth.uid() 
        AND u.role IN ('people_manager', 'people_developer', 'general_manager')
    )
);

-- Users can delete action points if they created them or have management access
CREATE POLICY "Users can delete action points they created or manage"
ON action_points FOR DELETE
USING (
    auth.uid() = created_by_id OR
    EXISTS (
        SELECT 1 FROM meetings m 
        WHERE m.id = action_points.meeting_id 
        AND m.manager_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM users u WHERE u.id = auth.uid() 
        AND u.role IN ('people_manager', 'people_developer', 'general_manager')
    )
);

-- RLS Policies for action_point_comments
CREATE POLICY "Users can view comments on action points they have access to"
ON action_point_comments FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM action_points ap 
        WHERE ap.id = action_point_comments.action_point_id 
        AND (
            auth.uid() = ap.owner_id OR 
            auth.uid() = ap.assigned_by_id OR 
            auth.uid() = ap.created_by_id OR
            auth.uid()::text = ANY(SELECT jsonb_array_elements_text(ap.impacted_participants))
        )
    ) OR
    (action_point_comments.is_internal = false AND EXISTS (
        SELECT 1 FROM action_points ap 
        JOIN meetings m ON m.id = ap.meeting_id
        WHERE ap.id = action_point_comments.action_point_id 
        AND (m.manager_id = auth.uid() OR m.employee_id IN (
            SELECT id FROM employees WHERE manager_user_id = auth.uid()
        ))
    ))
);

CREATE POLICY "Users can create comments on action points they have access to"
ON action_point_comments FOR INSERT
WITH CHECK (
    auth.role() = 'authenticated' AND
    EXISTS (
        SELECT 1 FROM action_points ap 
        WHERE ap.id = action_point_comments.action_point_id 
        AND (
            auth.uid() = ap.owner_id OR 
            auth.uid() = ap.assigned_by_id OR 
            auth.uid() = ap.created_by_id OR
            auth.uid()::text = ANY(SELECT jsonb_array_elements_text(ap.impacted_participants)) OR
            EXISTS (
                SELECT 1 FROM meetings m 
                WHERE m.id = ap.meeting_id 
                AND (m.manager_id = auth.uid() OR m.employee_id IN (
                    SELECT id FROM employees WHERE manager_user_id = auth.uid()
                ))
            )
        )
    )
);

-- RLS Policies for action_point_status_history (read-only for audit)
CREATE POLICY "Users can view status history for action points they have access to"
ON action_point_status_history FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM action_points ap 
        WHERE ap.id = action_point_status_history.action_point_id 
        AND (
            auth.uid() = ap.owner_id OR 
            auth.uid() = ap.assigned_by_id OR 
            auth.uid() = ap.created_by_id OR
            auth.uid()::text = ANY(SELECT jsonb_array_elements_text(ap.impacted_participants)) OR
            EXISTS (
                SELECT 1 FROM meetings m 
                WHERE m.id = ap.meeting_id 
                AND (m.manager_id = auth.uid() OR m.employee_id IN (
                    SELECT id FROM employees WHERE manager_user_id = auth.uid()
                ))
            )
        )
    )
);

-- Comments
COMMENT ON TABLE action_points IS 'Dedicated action points table with proper tracking, assignment, and management features';
COMMENT ON TABLE action_point_comments IS 'Comments and updates system for action points collaboration';
COMMENT ON TABLE action_point_status_history IS 'Audit trail for action point status and progress changes';

COMMENT ON COLUMN action_points.owner_id IS 'User responsible for completing this action point';
COMMENT ON COLUMN action_points.assigned_by_id IS 'User who assigned/created this action point';
COMMENT ON COLUMN action_points.impacted_participants IS 'JSON array of user IDs affected by this action point';
COMMENT ON COLUMN action_points.depends_on_action_ids IS 'Array of action point IDs this action depends on';
COMMENT ON COLUMN action_points.blocks_action_ids IS 'Array of action point IDs this action blocks';
COMMENT ON COLUMN action_points.tags IS 'JSON array of tags for categorization';
COMMENT ON COLUMN action_points.completion_percentage IS 'Percentage of completion (0-100)';
