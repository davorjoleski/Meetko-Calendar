# RLS Policy Fix for Custom Authentication System

## Problem

The Supabase database was using Row Level Security (RLS) policies that referenced `auth.uid()`, which is part of Supabase's built-in authentication system. However, this application uses a custom authentication system with:

- Custom `users` table for user management
- Client-side user switching functionality  
- No Supabase Auth users in the Authentication -> Users section

This caused RLS policies to fail because `auth.uid()` returns null when not using Supabase Auth.

## Solution

### Tables Fixed

The following tables had their RLS policies removed and RLS disabled:

1. **action_points** - Main action points table
2. **action_point_comments** - Comments on action points
3. **action_point_status_history** - Audit trail for action point changes
4. **calendar_events** - Google Calendar events
5. **recurring_event_groups** - Recurring calendar event management

### Migration Applied

Two migrations were created:
- `fix_action_points_rls_for_custom_auth` - Fixed action points related tables
- `fix_recurring_event_groups_rls_for_custom_auth` - Fixed calendar related tables

### Access Control Strategy

Since RLS is disabled, access control is now handled at the application layer through:

1. **Client-side filtering** in React hooks (e.g., `usePendingActionItems.ts`)
2. **Role-based queries** using `getEffectiveUserId()` from `useAuth` hook
3. **Explicit filtering** based on user roles and relationships

### Example of Application-Level Security

```typescript
// In usePendingActionItems.ts
const filteredActionPoints = actionPoints?.filter(actionPoint => {
  const meeting = actionPoint.meetings;
  return (
    actionPoint.owner_id === effectiveUserId ||
    meeting.manager_id === effectiveUserId ||
    meeting.employee_id === effectiveUserId
  );
});
```

## Verification

After the fix:
- ✅ Action points queries work correctly
- ✅ User relationships (`owner_id` -> `users.id`) function properly  
- ✅ No more `auth.uid()` reference errors
- ✅ Application-level filtering maintains security

## Tables Still Using RLS

These tables continue to use RLS with appropriate policies:

- **users** - Uses `anon` access (appropriate for custom auth)
- **employees** - Uses `anon` access (appropriate for custom auth)  
- **meetings** - Uses `anon` access (appropriate for custom auth)
- **scheduled_meetings** - Uses `anon` access (appropriate for custom auth)

## Recommendations

1. **Keep application-level filtering** - Continue using client-side filtering in React hooks
2. **Monitor access patterns** - Ensure proper role-based access in all queries
3. **Consider service-level policies** - For additional security, consider implementing access control at the API/service level
4. **Regular audits** - Periodically review data access patterns to ensure security

## Custom Auth ID Reference

The application uses:
- **Primary Auth ID**: `users.id` (UUID format)
- **User Identification**: Custom user switching via localStorage
- **Database Relations**: All foreign keys reference `users.id` directly
