# Meeting Types Display Ordering

## Overview
The `meeting_types` table now includes a `display_order` column that controls the order in which meeting types appear in UI components like modals and dropdowns.

## Database Schema
```sql
ALTER TABLE meeting_types 
ADD COLUMN display_order INTEGER DEFAULT 999;
```

## Current Ordering (as of 2025-01-31)
| Order | Meeting Type | Active | Description |
|-------|--------------|--------|-------------|
| 1 | 1:1 Meeting | ✅ | Most common meeting type, appears first |
| 2 | Performance Evaluation | ✅ | Second most important |
| 3 | Training | ✅ | Learning and development sessions |
| 4 | Company Event | ✅ | Company-wide events |
| 5 | Alignment | ❌ | Team alignment meetings (inactive) |
| 6 | Recurring Daily | ❌ | Daily standups (inactive) |
| 7 | Accident Meeting | ❌ | Emergency meetings (inactive) |
| 8 | Other | ✅ | Catch-all category, appears last |

## Frontend Implementation
The `useMeetingTypes` hook now orders results by `display_order`:

```typescript
.order('display_order', { ascending: true })
```

## Adding New Meeting Types
When adding new meeting types:

1. **Assign appropriate order value**: Consider where it should appear in the list
2. **Use gaps**: Leave room for future insertions (e.g., use 15, 25, 35 instead of 1, 2, 3)
3. **Default value**: New types without explicit order get `999` (appear at end)

## Reordering Meeting Types
To change the display order:

```sql
-- Example: Move "Training" to appear before "Performance Evaluation"
UPDATE meeting_types 
SET display_order = 1.5 
WHERE name = 'Training';

-- Then optionally renumber to clean integers
UPDATE meeting_types SET display_order = 1 WHERE name = '1:1 Meeting';
UPDATE meeting_types SET display_order = 2 WHERE name = 'Training';
UPDATE meeting_types SET display_order = 3 WHERE name = 'Performance Evaluation';
-- etc.
```

## UI Components Affected
- Event registration modals
- Event scheduling modals
- Meeting type selection dropdowns
- Any component using `useMeetingTypes()` hook

## Performance
- Index created on `display_order` column for optimal query performance
- Frontend caching via React Query (5-minute stale time)

## Migration Files
- **Dev Environment**: Applied via MCP Supabase tools
- **Production**: `supabase/migrations/20250131000001-add-meeting-types-display-order.sql`
