# Environment Setup Guide

This application supports both development and production environments with automatic environment detection and fallback mechanisms.

## Environment Priority

The application uses the following priority order for environment variables:

1. **VITE_*** (Development) - Highest priority
2. **Process Environment** (Direct environment variables like SUPABASE_URL)

3. **SECRET_*** (Legacy fallback)

## Development Setup

For local development, create a `.env.local` file with VITE_ prefixed variables:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GOOGLE_CALENDAR_CLIENT_ID=your_google_client_id
VITE_SLACK_BOT_TOKEN=your_slack_bot_token
```

## Production Setup

Set up environment variables in your production environment:

```bash
# Required environment variables
export SUPABASE_URL=your_supabase_url
export SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional integrations
export GOOGLE_CALENDAR_CLIENT_ID=your_google_client_id
export GOOGLE_CALENDAR_CLIENT_SECRET=your_google_client_secret
export SLACK_BOT_TOKEN=your_slack_bot_token
export SLACK_SIGNING_SECRET=your_slack_signing_secret
```

## Environment Detection

The application automatically detects the environment:

- **Development**: Uses VITE_ environment variables
- **Production**: Falls back to process.env

## Troubleshooting

### Missing Environment Variables

The application will show helpful error messages:

- **Development**: "Please set VITE_SUPABASE_URL in development"
- **Production**: "Please set SUPABASE_URL in production environment"

### Checking Environment Status

In development mode, the console will show environment configuration details.

## Security Best Practices

1. **Never commit secrets** to version control
2. **Use VITE_ prefix** only for development variables
3. **Use environment variables** for production sensitive data
4. **Rotate secrets regularly** in production
5. **Use least privilege** access for secret permissions

## Migration from Legacy Setup

If you have existing SECRET_ prefixed variables, they will work as a fallback. To migrate:

1. Set up environment variables in your production environment
2. Test in staging environment
3. Deploy to production
4. Remove legacy SECRET_ variables once confirmed working
