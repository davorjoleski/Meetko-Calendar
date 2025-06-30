# Slack OAuth Setup Guide

## 1. Create Environment Variables

Create a `.env.local` file in your project root with:

```bash
# Slack App Credentials
VITE_SLACK_CLIENT_ID=your_slack_client_id_here
VITE_SLACK_CLIENT_SECRET=your_slack_client_secret_here
```

## 2. Generate SSL Certificates

Slack requires HTTPS for OAuth callbacks. Generate SSL certificates for localhost:

```bash
npm run generate-ssl
```

This will create `localhost.pem` and `localhost-key.pem` files in your project root.

## 3. Configure Your Slack App

1. Go to https://api.slack.com/apps
2. Select your app
3. Go to **OAuth & Permissions** in the sidebar
4. Add these **Redirect URLs**:
   - `https://localhost:8080/auth/slack/callback` (for development)
   - `https://yourdomain.com/auth/slack/callback` (for production)

5. Add these **Bot Token Scopes**:
   - `chat:write`
   - `users:read` 
   - `channels:read`

6. Get your credentials:
   - **Client ID**: Found in "App Credentials" section
   - **Client Secret**: Found in "App Credentials" section (click "Show")

## 4. Add Slack Credentials to Supabase

Add your Slack app credentials to Supabase Edge Functions secrets:

1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions → Secrets**
3. Add these secrets:
   - `SLACK_CLIENT_ID`: Your Slack app's Client ID
   - `SLACK_CLIENT_SECRET`: Your Slack app's Client Secret

## 5. How the OAuth Flow Works

1. User clicks "Connect Slack App" in Settings
2. Redirects to Slack authorization page
3. User approves the app
4. Slack redirects to `/auth/slack/callback` with authorization code
5. Our callback page exchanges code for bot token
6. User copies the bot token
7. User adds token to Supabase Edge Functions Secrets as `SLACK_BOT_TOKEN`

## 6. Valid Callback URL

Your app now responds to: `https://localhost:8080/auth/slack/callback`

This handles the OAuth callback and displays the bot token for manual setup in Supabase.

## 7. Test the Integration

1. Start your app: `npm run dev`
2. Go to Settings → Slack tab
3. Click "Connect Slack App"
4. Authorize the app in Slack
5. Copy the displayed bot token
6. Add to Supabase → Edge Functions → Secrets as `SLACK_BOT_TOKEN`
7. Test the connection in Settings 