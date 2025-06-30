# Slack Integration Setup Guide

This guide will help you set up Slack integration for your meetwell-momentum-tracker app.

## Prerequisites

1. A Slack workspace where you want to install the bot
2. Admin access to your Supabase project
3. Access to your Slack workspace admin settings

## Step 1: Create a Slack App

1. Go to [https://api.slack.com/apps](https://api.slack.com/apps)
2. Click **"Create New App"**
3. Choose **"From scratch"**
4. Enter app name: `Meetwell Bot` (or your preferred name)
5. Select your workspace
6. Click **"Create App"**

## Step 2: Configure Bot Permissions

1. In your Slack app settings, go to **"OAuth & Permissions"**
2. Scroll down to **"Scopes"** section
3. Add the following **Bot Token Scopes**:
   - `chat:write` - Send messages as the bot
   - `users:read` - Read user information
   - `channels:read` - Read channel information

## Step 3: Install App to Workspace

1. In **"OAuth & Permissions"**, click **"Install to Workspace"**
2. Review permissions and click **"Allow"**
3. Copy the **"Bot User OAuth Token"** (starts with `xoxb-`)

## Step 4: Configure Environment Variables

1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **Edge Functions** → **Environment Variables**
3. Add the following environment variable:
   - **Name**: `SLACK_BOT_TOKEN`
   - **Value**: Your Bot User OAuth Token from Step 3

## Step 5: Test the Integration

1. Open your meetwell app and go to **Settings** → **Slack** tab
2. Click **"Test Slack Connection"** to verify the bot token works
3. Find your Slack User ID:
   - In Slack, click your profile picture
   - Click **"Profile"** → **"More"** → **"Copy member ID"**
   - The ID will look like `U1234567890`
4. Enter your Slack User ID in the app and click **"Save"**
5. Click **"Send Test Message"** to receive a test message in your Slack DMs

## Step 6: Configure Team Members

Each user who wants to receive Slack notifications needs to:
1. Find their Slack User ID (same process as Step 5.3)
2. Go to **Settings** → **Slack** tab in the app
3. Enter their Slack User ID and save it

## Database Changes Applied

The following fields have been added to your database:

### Users Table
- `slack_user_id` (TEXT) - Slack User ID for managers/people developers
- `slack_workspace_id` (TEXT) - Slack workspace ID (optional)

### Employees Table  
- `slack_user_id` (TEXT) - Slack User ID for employees
- `slack_workspace_id` (TEXT) - Slack workspace ID (optional)

## Edge Functions Deployed

- **slack-test** - Function for testing Slack connection and sending test messages

## Next Steps

Once the basic connection is working, you can:
1. Implement automated meeting reminders
2. Add Slack notifications for meeting completions
3. Create interactive Slack commands for meeting management

## Troubleshooting

### "Connection Failed" Error
- Verify your `SLACK_BOT_TOKEN` environment variable is set correctly
- Make sure the token starts with `xoxb-`
- Check that the bot has the required permissions

### "Failed to Send Message" Error
- Verify the Slack User ID is correct (starts with 'U')
- Make sure the user is in the same workspace as the bot
- Check that the bot can send direct messages to the user

### Finding Slack User ID
If you can't find the "Copy member ID" option:
1. Right-click on the user's name in a channel
2. Select "View profile"
3. Click the "More" menu (three dots)
4. Select "Copy member ID"

## Support

If you encounter issues:
1. Check the Edge Function logs in your Supabase dashboard
2. Verify all environment variables are set correctly
3. Test the connection step by step using the Settings page 