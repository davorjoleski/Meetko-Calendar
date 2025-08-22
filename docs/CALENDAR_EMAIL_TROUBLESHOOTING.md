# Calendar Email Notification Troubleshooting

## Overview

When you schedule a calendar event through the application, email notifications should be sent to all attendees. If emails are not being received, follow this troubleshooting guide.

## ✅ Recent Fixes Applied

The following improvements have been implemented to ensure email notifications are sent:

1. **Added `sendNotifications=true`** parameter to Google Calendar API calls
2. **Added `sendUpdates=all`** to ensure all attendees receive notifications
3. **Improved attendee structure** with proper `responseStatus` field
4. **Enhanced guest permissions** for better email delivery

## 🔍 Troubleshooting Steps

### 1. Check Google Calendar Integration

Ensure the user creating the event has:
- ✅ Google Calendar connected in Settings
- ✅ Valid OAuth tokens (not expired)
- ✅ Proper Google Calendar permissions

### 2. Verify Attendee Email Addresses

- ✅ Email addresses are valid and correctly formatted
- ✅ No typos in email addresses
- ✅ Attendees have Google accounts (recommended)

### 3. Check Attendee Google Calendar Settings

Recipients should verify their Google Calendar notification settings:

1. Go to [Google Calendar Settings](https://calendar.google.com/calendar/u/0/r/settings)
2. Click "Notifications" in the left sidebar
3. Ensure "Email" notifications are enabled for:
   - **Events** → "Email" checked
   - **Invitations** → "Email" checked

### 4. Check Email Filters and Spam

Attendees should check:
- ✅ Spam/Junk folder for calendar invitations
- ✅ Email filters that might block calendar notifications
- ✅ Corporate email security settings

### 5. Google Calendar API Permissions

The application requires these Google Calendar scopes:
- `https://www.googleapis.com/auth/calendar`
- `https://www.googleapis.com/auth/calendar.events`

### 6. Test with Known Working Email

Try creating a test event with:
1. Your own email address
2. A Gmail account you control
3. Check if the invitation arrives

## 🛠️ Technical Details

### Email Notification Parameters

The updated Google Calendar function now uses:
```typescript
// For event creation
'?sendNotifications=true&sendUpdates=all'

// For event updates  
'?sendNotifications=true&sendUpdates=all'
```

### Attendee Structure

Attendees are now properly formatted:
```typescript
attendees: eventData.attendeeEmails?.map(email => ({ 
  email,
  responseStatus: 'needsAction'
}))
```

### Email Reminders

Events include both email and popup reminders:
```typescript
reminders: {
  useDefault: false,
  overrides: [
    { method: 'email', minutes: 24 * 60 }, // 1 day before
    { method: 'popup', minutes: 30 } // 30 minutes before
  ]
}
```

## 🚨 Common Issues

### Issue: No emails sent at all
**Solution**: Check Google Calendar OAuth connection and re-authenticate if needed

### Issue: Some attendees don't receive emails
**Solution**: Verify email addresses and ask attendees to check spam folders

### Issue: Emails delayed
**Solution**: Google Calendar emails can take a few minutes to deliver

### Issue: Only organizer receives emails
**Solution**: Ensure `sendNotifications=true` parameter is included (now fixed)

## 📞 Support

If email notifications still don't work after following these steps:

1. Check browser console for any API errors
2. Verify Google Calendar OAuth scope permissions
3. Test with a simple event to a known working email
4. Contact system administrator for OAuth configuration review

## 🔄 Testing Email Notifications

To test if email notifications are working:

1. Create a test calendar event
2. Add your own email as an attendee
3. Check your email within 5-10 minutes
4. If received, the system is working correctly

The email should contain:
- Event title and description
- Date and time details
- Meeting location (if provided)
- Options to Accept/Decline/Tentative
