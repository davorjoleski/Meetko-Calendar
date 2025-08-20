# Google OAuth Setup for Meetko

This guide explains how to set up Google OAuth authentication for Meetko, which integrates both user login and Google Calendar access.

## Overview

The new Meetko authentication system uses Google OAuth as the primary authentication method, automatically connecting:
- **User Login**: Sign in with Google account
- **Google Calendar**: Automatic calendar integration for meeting scheduling
- **User Matching**: Links Google accounts to existing employee records

## Environment Variables Required

You need to set up these environment variables:

### Development (.env.local)
```env
VITE_GOOGLE_CALENDAR_CLIENT_ID=your_google_client_id
```

### Production (Supabase Secrets)
```bash
# Frontend
GOOGLE_CALENDAR_CLIENT_ID=your_google_client_id

# Backend (Supabase Edge Functions)
GOOGLE_CALENDAR_CLIENT_SECRET=your_google_client_secret
```

## Google Cloud Console Setup

### 1. Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing project
3. Enable the required APIs

### 2. Enable Required APIs
Enable these APIs in your Google Cloud project:
- **Google Calendar API**
- **Google+ API** (for user info)

### 3. Create OAuth 2.0 Credentials
1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > OAuth 2.0 Client IDs**
3. Choose **Web Application**
4. Set up authorized redirect URIs:
   - Development: `http://localhost:8080/auth/google/callback`
   - Production: `https://your-domain.com/auth/google/callback`

### 4. Configure OAuth Consent Screen
1. Go to **APIs & Services > OAuth consent screen**
2. Choose **Internal** (for organization use) or **External**
3. Fill required information:
   - Application name: "Meetko"
   - User support email
   - Developer contact email
4. Add scopes:
   - `openid`
   - `profile`
   - `email`
   - `https://www.googleapis.com/auth/calendar`

### 5. Configure for Persistent Authentication
To prevent repeated consent prompts:
1. **OAuth Consent Screen**: Set to "Internal" if for organization use
2. **Scopes**: Ensure all required scopes are pre-approved
3. **Domain Verification**: Verify your domain if using "External" consent screen
4. **Refresh Tokens**: The app automatically manages token refresh for persistent sessions

## Authentication Features

### Persistent Sessions
- **No Repeated Logins**: Once authenticated, users stay logged in across browser sessions
- **Automatic Token Refresh**: Access tokens are automatically refreshed using stored refresh tokens
- **Incremental Authorization**: Calendar permissions can be added without full re-authentication
- **Session Validation**: Tokens are validated and refreshed proactively to prevent expiration

### User Experience
- **Single Sign-On**: Users authenticate once and maintain access
- **Smart Prompts**: Only shows account selection, not consent, for returning users
- **Seamless Integration**: Calendar access can be added to existing sessions without logout

## Deployment Setup

### Development
1. Copy your Client ID to `.env.local`:
   ```env
   VITE_GOOGLE_CALENDAR_CLIENT_ID=123456789-abc.apps.googleusercontent.com
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

### Production (Supabase)
1. Set secrets in Supabase:
   ```bash
   npx ampx sandbox secret set GOOGLE_CALENDAR_CLIENT_ID
   npx ampx sandbox secret set GOOGLE_CALENDAR_CLIENT_SECRET
   ```

2. Deploy the edge functions:
   ```bash
   npx ampx sandbox
   ```

## How the Flow Works

### 1. User Login Process
```mermaid
sequenceDiagram
    User->>Login Page: Clicks "Continue with Google"
    Login Page->>Google: Redirects to OAuth consent
    Google->>User: Shows consent screen
    User->>Google: Grants permissions
    Google->>Callback: Redirects with auth code
    Callback->>Google Calendar Function: Exchanges code for tokens
    Google Calendar Function->>Google Auth Function: Creates/updates user
    Google Auth Function->>Database: Stores user + tokens
    Callback->>Dashboard: User logged in with calendar connected
```

### 2. Integration Benefits
- **Single Sign-On**: One login for everything
- **Automatic Calendar**: No separate calendar setup needed
- **User Matching**: Matches Google accounts with employee records
- **Secure Tokens**: OAuth tokens stored securely in backend
- **Token Refresh**: Automatic token renewal

### 3. User Experience
1. **New Users**: 
   - Sign in with Google → Account created automatically
   - Calendar immediately available for meeting scheduling
   
2. **Existing Users**:
   - Sign in with Google → Account linked and calendar connected
   - Previous meeting data preserved

## Security Considerations

- **No Password Storage**: Uses Google OAuth, no local passwords
- **Token Security**: Access tokens stored server-side only
- **Automatic Refresh**: Tokens automatically renewed
- **Scope Limitation**: Only requests necessary permissions
- **RLS Security**: Database access controlled by Row Level Security

## Troubleshooting

### Common Issues

1. **"Configuration Missing" Error**
   - Check environment variables are set correctly
   - Verify Client ID format

2. **"Redirect URI Mismatch"**
   - Add correct redirect URI in Google Cloud Console
   - Check domain matches exactly

3. **"Access Blocked"**
   - Ensure OAuth consent screen is configured
   - Check user email domain if using internal app

4. **"Failed to Exchange Code"**
   - Verify Client Secret is set in Supabase
   - Check edge function deployment

### Support

For additional help:
1. Check the browser console for detailed error messages
2. Review Supabase edge function logs
3. Verify Google Cloud Console settings
4. Contact system administrator

## Migration from Legacy Login

Existing users can continue using the legacy login temporarily:
1. Click "Show Legacy Login" on the login page
2. Use existing email/password
3. Recommended: Switch to Google OAuth for better security

The legacy login will be phased out once all users migrate to Google OAuth.
