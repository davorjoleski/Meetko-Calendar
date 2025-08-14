#!/bin/bash

# Setup script for AWS Amplify secrets
echo "🔐 Setting up AWS Amplify secrets..."

# Check if Amplify CLI is installed
if ! command -v ampx &> /dev/null; then
    echo "❌ Amplify CLI not found. Installing..."
    npm install -g @aws-amplify/cli-core
fi

# Function to set secret securely
set_secret() {
    local secret_name="$1"
    local description="$2"
    
    echo "Setting $secret_name ($description):"
    read -s -p "Enter value: " secret_value
    echo
    
    if [ -n "$secret_value" ]; then
        echo "$secret_value" | npx ampx sandbox secret set "$secret_name" --stdin
        echo "✅ $secret_name set successfully"
    else
        echo "⚠️ Skipping empty value for $secret_name"
    fi
    echo
}

echo "Setting up Supabase secrets..."
set_secret "SUPABASE_URL" "Supabase project URL"
set_secret "SUPABASE_ANON_KEY" "Supabase anonymous key"
set_secret "SUPABASE_SERVICE_ROLE_KEY" "Supabase service role key (for functions)"

echo "Setting up Google Calendar integration secrets..."
read -p "Do you want to set up Google Calendar integration? (y/N): " setup_google
if [[ $setup_google =~ ^[Yy]$ ]]; then
    set_secret "GOOGLE_CALENDAR_CLIENT_ID" "Google Calendar OAuth client ID"
    set_secret "GOOGLE_CALENDAR_CLIENT_SECRET" "Google Calendar OAuth client secret"
fi

echo "Setting up Slack integration secrets..."
read -p "Do you want to set up Slack integration? (y/N): " setup_slack
if [[ $setup_slack =~ ^[Yy]$ ]]; then
    set_secret "SLACK_BOT_TOKEN" "Slack bot token"
    set_secret "SLACK_SIGNING_SECRET" "Slack signing secret"
fi

echo
echo "🎉 Amplify secrets setup complete!"
echo
echo "Next steps:"
echo "1. Deploy your backend: npx ampx sandbox"
echo "2. For production: npx ampx pipeline-deploy --branch main"
echo
echo "📚 Documentation:"
echo "- Development: Use VITE_* environment variables in .env.local"
echo "- Production: Secrets are automatically injected by AWS Amplify"
