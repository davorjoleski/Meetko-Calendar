# Meeting Type Specific Fields Migration

## Overview
This migration adds dedicated columns to support all meeting type specific fields in both `scheduled_meetings` and `meetings` tables. Uses a denormalized approach where not all fields will be used for every meeting type.

## Migration Details
- **File**: `supabase/migrations/20250131000000-add-meeting-type-specific-fields.sql`
- **Applied to Dev**: ✅ Successfully applied to Dev environment (`ielnmsakalwjlsxdoqbv`)
- **Status**: Ready for Production deployment

## New Fields Added

### Common Fields (All Meeting Types)
| Field | Type | Description |
|-------|------|-------------|
| `title` | TEXT | Meeting title - used by all meeting types |
| `description` | TEXT | Additional meeting description/preparation notes |

### Training Specific Fields
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `training_topic` | TEXT | NULL | Training topic (e.g., "Technical Skills", "Soft Skills") |
| `learning_objectives` | TEXT | NULL | Learning objectives for the training |
| `certification_required` | BOOLEAN | FALSE | Whether certification is required |

### Performance Evaluation Specific Fields
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `evaluation_period` | TEXT | NULL | Performance evaluation period (e.g., "Q1 2024") |

### Company Event Specific Fields
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `event_type` | TEXT | NULL | Type of company event (e.g., "Team Building", "Annual Meeting") |
| `event_location` | TEXT | NULL | Specific event venue/location |
| `attendance_required` | BOOLEAN | FALSE | Whether attendance is mandatory |

### Generic Meeting Specific Fields
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `meeting_objectives` | TEXT | NULL | Meeting objectives |
| `expected_outcomes` | TEXT | NULL | Expected meeting outcomes |

## Database Changes Applied

### Tables Modified
- ✅ `scheduled_meetings` - All new fields added
- ✅ `meetings` - All new fields added

### Indexes Created
- ✅ `idx_scheduled_meetings_training_topic` - For training topic queries
- ✅ `idx_scheduled_meetings_event_type` - For event type queries  
- ✅ `idx_scheduled_meetings_evaluation_period` - For evaluation period queries
- ✅ `idx_scheduled_meetings_certification_required` - For certification queries
- ✅ `idx_meetings_training_topic` - For completed training meetings
- ✅ `idx_meetings_event_type` - For completed company events
- ✅ `idx_meetings_evaluation_period` - For completed evaluations
- ✅ `idx_meetings_certification_required` - For completed certifications

## Field Usage by Meeting Type

### 1:1 Meeting
- ✅ `title` - Meeting title
- ✅ `agenda` - Topics to discuss (existing field)
- ❌ Other fields remain NULL

### Performance Evaluation
- ✅ `title` - Evaluation title
- ✅ `evaluation_period` - Review period
- ✅ `agenda` - Review focus areas (existing field)
- ✅ `description` - Preparation instructions
- ❌ Other fields remain NULL

### Training
- ✅ `title` - Training title
- ✅ `training_topic` - Training topic
- ✅ `learning_objectives` - Learning objectives
- ✅ `description` - Training materials & preparation
- ✅ `certification_required` - Certification flag
- ❌ Other fields remain NULL

### Company Event
- ✅ `title` - Event title
- ✅ `event_type` - Type of event
- ✅ `event_location` - Event venue
- ✅ `attendance_required` - Attendance flag
- ✅ `agenda` - Event description & agenda (existing field)
- ✅ `description` - Preparation required
- ❌ Other fields remain NULL

### Generic Meeting
- ✅ `title` - Meeting title
- ✅ `meeting_objectives` - Meeting objectives
- ✅ `agenda` - Meeting agenda (existing field)
- ✅ `expected_outcomes` - Expected outcomes
- ✅ `description` - Preparation notes
- ❌ Other fields remain NULL

## Benefits

### ✅ Data Integrity
- All meeting type specific data is now properly stored
- No more data loss when creating different meeting types
- Structured storage instead of concatenated text

### ✅ Query Performance
- Dedicated indexes for common queries
- Efficient filtering by meeting type characteristics
- Better reporting capabilities

### ✅ Future Extensibility
- Easy to add new meeting types
- Consistent field naming convention
- Room for additional meeting-specific fields

## Next Steps

### Code Updates Required
1. **Update Form Handlers** - Modify `AddEventModal.tsx` and `ScheduleEventModal.tsx` to save to new fields
2. **Update Type Definitions** - Regenerate Supabase types
3. **Update Display Components** - Show meeting-specific data in UI
4. **Update Hooks** - Modify `useScheduledMeetings` and `useMeetings` to handle new fields

### Production Deployment
1. **Review Migration** - Verify all changes in Dev environment
2. **Apply to Production** - Run the same migration on Production Supabase
3. **Deploy Code Changes** - Update frontend to use new fields
4. **Monitor** - Verify data is being saved correctly

## Migration SQL Location
```
/Users/dime/www/meetwell-momentum-tracker/supabase/migrations/20250131000000-add-meeting-type-specific-fields.sql
```

This file can be applied to Production when ready.
