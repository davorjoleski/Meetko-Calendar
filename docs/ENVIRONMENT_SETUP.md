# Environment Setup Guide

This application supports both development and production environments with automatic environment detection and fallback mechanisms.

## Environment Priority

The application uses the following priority order for environment variables:

1. **VITE_*** (Development) - Highest priority
2. **Process Environment** (Direct environment variables like SUPABASE_URL)
3. **AWS Amplify Secrets** (Production on AWS Amplify - via process.env.secrets)
4. **SECRET_*** (Legacy fallback)

## Development Setup

For local development, create a `.env.local` file with VITE_ prefixed variables:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GOOGLE_CALENDAR_CLIENT_ID=your_google_client_id
VITE_SLACK_BOT_TOKEN=your_slack_bot_token
```

## Production Setup (AWS Amplify)

### 1. Install Amplify CLI

```bash
npm install -g @aws-amplify/cli-core
```

### 2. Set up secrets using the provided script

```bash
./scripts/setup-amplify-secrets.sh
```

Or manually set secrets:

```bash
# Required secrets
npx ampx sandbox secret set SUPABASE_URL
npx ampx sandbox secret set SUPABASE_ANON_KEY

# Optional integrations
npx ampx sandbox secret set GOOGLE_CALENDAR_CLIENT_ID
npx ampx sandbox secret set GOOGLE_CALENDAR_CLIENT_SECRET
npx ampx sandbox secret set SLACK_BOT_TOKEN
npx ampx sandbox secret set SLACK_SIGNING_SECRET
```

### 3. Deploy to sandbox

```bash
npx ampx sandbox
```

### 4. Deploy to production

```bash
npx ampx pipeline-deploy --branch main --app-id YOUR_APP_ID
```

## Backend Configuration

The `amplify/backend.ts` file defines all the secrets that will be available in your production environment:

```typescript
import { defineBackend, secret } from '@aws-amplify/backend'

const supabaseUrl = secret('SUPABASE_URL')
const supabaseAnonKey = secret('SUPABASE_ANON_KEY')
// ... other secrets

export const backend = defineBackend({
  // your resources
})
```

## Environment Detection

The application automatically detects the environment:

- **Development**: Uses VITE_ environment variables
- **AWS Amplify**: Uses AWS Amplify secrets
- **Other Production**: Falls back to process.env

## Troubleshooting

### Missing Environment Variables

The application will show helpful error messages:

- **Development**: "Please set VITE_SUPABASE_URL in development"
- **Production**: "Please set SUPABASE_URL in AWS Amplify secrets"

### Checking Environment Status

In development mode, the console will show environment configuration details.

### Secret Management Commands

```bash
# List all secrets
npx ampx sandbox secret list

# Remove a secret
npx ampx sandbox secret remove SECRET_NAME

# Update a secret
npx ampx sandbox secret set SECRET_NAME
```

## Security Best Practices

1. **Never commit secrets** to version control
2. **Use VITE_ prefix** only for development variables
3. **Use Amplify secrets** for production sensitive data
4. **Rotate secrets regularly** in production
5. **Use least privilege** access for secret permissions

## Migration from Legacy Setup

If you have existing SECRET_ prefixed variables, they will work as a fallback. To migrate:

1. Set up Amplify secrets using the script
2. Test in sandbox environment
3. Deploy to production
4. Remove legacy SECRET_ variables once confirmed working
