# Organizational Google Calendar Integration Setup Guide

This guide will help you set up centralized Google Calendar integration for your meetwell-momentum-tracker app. This approach uses a single organizational Google account to manage all 1:1 meetings, similar to how Slack bots work.

## Overview: Centralized vs Individual Calendars

**✅ Recommended: Centralized Organizational Calendar**
- Single Google account (e.g., `meetko@yourcompany.com`) manages all meetings
- Only admin needs to set up the integration
- All employees receive invites from the organizational calendar
- No individual user setup required

**❌ Alternative: Individual User Calendars** 
- Each user connects their personal Google Calendar
- More setup friction for users
- Harder to manage organizationally

## Prerequisites

1. A dedicated Google account for your organization (e.g., `meetko@yourcompany.com`)
2. Admin access to your Supabase project
3. Access to Google Cloud Console

## Step 1: Create Organizational Google Account

1. Create a new Google account specifically for Meetko:
   - Email: `meetko@yourcompany.com` (or similar)
   - Name: "Meetko Calendar" or "Your Company 1:1 Meetings"
   - This will be the sender for all meeting invitations

2. Enable Google Calendar for this account
3. Optionally: Create a dedicated calendar named "1:1 Meetings"

## Step 2: Create a Google Cloud Project & Enable APIs

1. Sign in to [Google Cloud Console](https://console.cloud.google.com/) with your organizational account
2. Create a new project: "Meetko Calendar Integration"
3. Enable the following APIs:
   - **Google Calendar API**
   - **Google+ API** (for user info)

### Enable APIs:
1. Go to **APIs & Services** → **Library**
2. Search for "Google Calendar API" and click **Enable**
3. Search for "Google+ API" and click **Enable**

## Step 3: Create OAuth 2.0 Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **+ Create Credentials** → **OAuth client ID**
3. Configure the OAuth consent screen:
   - Choose **Internal** if using Google Workspace, **External** otherwise
   - App name: "Meetko 1:1 Meeting Scheduler"
   - User support email: Your organizational email
   - Developer contact: Your admin email
   - Add scopes: `calendar`, `userinfo.email`

4. For OAuth client ID:
   - Application type: **Web application**
   - Name: `Meetko Calendar Integration`
   - Authorized redirect URIs:
     - `http://localhost:8080/auth/google-calendar/callback` (development)
     - `https://yourdomain.com/auth/google-calendar/callback` (production)

5. Click **Create** and copy the **Client ID** and **Client Secret**

## Step 4: Configure Environment Variables

### For Local Development (.env.local):
```bash
# Google Calendar OAuth Credentials
VITE_GOOGLE_CALENDAR_CLIENT_ID=your_google_client_id_here
VITE_GOOGLE_CALENDAR_CLIENT_SECRET=your_google_client_secret_here
```

### For Supabase Edge Functions:
1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** → **Environment Variables**
3. Add these environment variables:
   - `GOOGLE_CALENDAR_CLIENT_ID`: Your Google OAuth Client ID
   - `GOOGLE_CALENDAR_CLIENT_SECRET`: Your Google OAuth Client Secret

## Step 5: Connect the Organizational Calendar

1. Start your development server: `npm run dev`
2. Go to **Settings** → **Calendar** tab (General Manager access required)
3. Click **"Connect Organizational Calendar"**
4. **Important**: Sign in with your organizational Google account (`meetko@yourcompany.com`)
5. Grant calendar permissions
6. You'll be redirected back with connection status showing "Connected"
7. Test the connection using the "Test Connection" button

## Step 6: Test the Integration

1. In the Calendar settings, use the "🧪 Calendar Meeting Test" section
2. Select an employee from the dropdown
3. Click "📅 Schedule Test 1:1 Meeting"
4. Check that:
   - Event appears in the organizational calendar
   - Employee receives invitation from `meetko@yourcompany.com`
   - Meeting details are correct

## Step 7: How It Works

### Centralized Flow:
1. **Admin Setup**: General Manager connects organizational Google account once
2. **Meeting Creation**: All 1:1 meetings created by the organizational calendar
3. **Employee Experience**: Employees receive calendar invites from `meetko@yourcompany.com`
4. **Management**: All meetings visible in the central organizational calendar

### Calendar Operations:
- **Create Events**: Automatically create calendar events for scheduled meetings
- **Update Events**: Sync changes when meetings are rescheduled  
- **Delete Events**: Remove events when meetings are cancelled
- **Attendee Invitations**: Automatically invite employees and managers
- **Reminders**: Set email and popup reminders from organizational account

## Step 8: Employee Experience

### What Employees See:
- **Calendar Invitation**: From "Meetko Calendar" or your organizational name
- **Meeting Details**: Clear subject line, description, and attendees
- **Automatic Reminders**: 24-hour email + 30-minute popup reminders
- **No Setup Required**: Employees don't need to connect any accounts

### Sample Invitation:
```
From: Meetko Calendar <meetko@yourcompany.com>
Subject: 1:1 Meeting: John Doe & Manager Name
When: Tomorrow, 2:00 PM - 3:00 PM
Location: Virtual Meeting

Description:
1:1 meeting scheduled through Meetko.
Participants: John Doe, Manager Name
```

## Step 9: Organizational Benefits

### For Administrators:
- **Single Point of Control**: All meetings in one calendar
- **Easy Oversight**: See all 1:1 meetings across the organization
- **Bulk Management**: Reschedule/cancel multiple meetings easily
- **Consistent Branding**: Professional appearance for all invites

### For Managers:
- **No Setup Required**: Just schedule meetings in Meetko
- **Automatic Invites**: Employees get calendar invites automatically
- **Easy Rescheduling**: Change meetings in Meetko, calendar updates automatically

### For Employees:
- **Zero Friction**: Receive invites like any other meeting
- **No Account Linking**: No need to connect personal calendars
- **Professional Experience**: Consistent, branded meeting invitations

## Security & Privacy

- **Organizational Control**: Single account managed by admin
- **Secure Storage**: Tokens encrypted in Supabase database
- **Minimal Permissions**: Only calendar read/write access for organizational account
- **Employee Privacy**: No access to personal calendars required

## Troubleshooting

### "Configuration Error" Message
- Verify environment variables are set in both local and Supabase
- Check that the client ID matches your Google Cloud project

### "Connection Failed" Error
- Ensure you're signing in with the organizational Google account
- Verify Google Calendar API is enabled in Google Cloud Console
- Check that OAuth redirect URIs match exactly

### "Missing Authentication Credential" Error
- The organizational calendar hasn't been connected yet
- Go to Settings → Calendar and connect the organizational account

### Employees Not Receiving Invites
- Check that employee email addresses are correct in the system
- Verify the organizational calendar has permission to send invites
- Check spam folders for calendar invitations

## Best Practices

### Account Management:
1. **Dedicated Account**: Use a specific account only for Meetko calendar integration
2. **Shared Access**: Give admin team access to the organizational Google account
3. **Backup**: Document credentials securely for admin team
4. **Monitoring**: Regularly check that calendar integration is working

### Calendar Organization:
1. **Dedicated Calendar**: Create a specific calendar for 1:1 meetings within the account
2. **Clear Naming**: Use descriptive meeting titles and descriptions
3. **Consistent Timing**: Standardize meeting durations and reminder settings
4. **Regular Cleanup**: Archive or clean up old meetings periodically

## Advanced Configuration

### Custom Calendar:
Instead of using the primary calendar, you can create a dedicated "1:1 Meetings" calendar:

1. In the organizational Google Calendar, create a new calendar
2. Name it "1:1 Meetings" or similar
3. Update the Edge function to use this specific calendar ID instead of "primary"

### Meeting Templates:
Customize the meeting invitation template in the Edge function:
- Company branding in descriptions
- Standard meeting locations (Zoom links, etc.)
- Custom reminder schedules
- Meeting agenda templates

This centralized approach provides a much better user experience while maintaining full organizational control over calendar integration! 🎉 