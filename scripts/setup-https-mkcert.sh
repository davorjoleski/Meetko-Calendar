#!/bin/bash

echo "🔐 Setting up HTTPS for localhost using mkcert..."

# Check if mkcert is installed
if ! command -v mkcert &> /dev/null; then
    echo "❌ mkcert is not installed."
    echo ""
    echo "💡 Install mkcert first:"
    echo "   macOS: brew install mkcert"
    echo "   Linux: apt install libnss3-tools && curl -JLO https://dl.filippo.io/mkcert/latest?for=linux/amd64 && chmod +x mkcert-v*-linux-amd64 && sudo cp mkcert-v*-linux-amd64 /usr/local/bin/mkcert"
    echo "   Windows: choco install mkcert"
    echo ""
    echo "Then run this script again."
    exit 1
fi

# Install the local CA
echo "📜 Installing local CA..."
mkcert -install

# Generate certificates for localhost
echo "🔑 Generating certificates for localhost..."
mkcert localhost 127.0.0.1 ::1

# Rename files to match our Vite config
if [ -f "localhost+2.pem" ]; then
    mv localhost+2.pem localhost.pem
    echo "✅ Renamed certificate file to localhost.pem"
fi

if [ -f "localhost+2-key.pem" ]; then
    mv localhost+2-key.pem localhost-key.pem
    echo "✅ Renamed key file to localhost-key.pem"
fi

echo ""
echo "✅ HTTPS setup complete!"
echo ""
echo "🚀 You can now run your app with HTTPS:"
echo "   npm run dev"
echo ""
echo "📝 Update your Slack app redirect URL to:"
echo "   https://localhost:8080/auth/slack/callback"
echo ""
echo "🔒 Your browser will trust these certificates automatically!" 