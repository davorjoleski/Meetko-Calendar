#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const certDir = path.resolve(__dirname, '..');
const keyPath = path.join(certDir, 'localhost-key.pem');
const certPath = path.join(certDir, 'localhost.pem');

// Check if certificates already exist
if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
  console.log('✅ SSL certificates already exist!');
  console.log(`Key: ${keyPath}`);
  console.log(`Cert: ${certPath}`);
  process.exit(0);
}

console.log('🔐 Generating SSL certificates for localhost...');

try {
  // Generate private key
  execSync(`openssl genrsa -out "${keyPath}" 2048`, { stdio: 'inherit' });
  
  // Generate certificate
  execSync(`openssl req -new -x509 -key "${keyPath}" -out "${certPath}" -days 365 -subj "/C=US/ST=Dev/L=Dev/O=Dev/CN=localhost"`, { stdio: 'inherit' });
  
  console.log('✅ SSL certificates generated successfully!');
  console.log(`Key: ${keyPath}`);
  console.log(`Cert: ${certPath}`);
  console.log('');
  console.log('🚀 You can now run your app with HTTPS:');
  console.log('   npm run dev');
  console.log('');
  console.log('📝 Update your Slack app redirect URL to:');
  console.log('   https://localhost:8080/auth/slack/callback');
  
} catch (error) {
  console.error('❌ Failed to generate SSL certificates:');
  console.error(error.message);
  console.log('');
  console.log('💡 Alternative: Use mkcert for easier certificate management:');
  console.log('   brew install mkcert (on macOS)');
  console.log('   mkcert -install');
  console.log('   mkcert localhost');
  console.log('   mv localhost.pem localhost.pem');
  console.log('   mv localhost-key.pem localhost-key.pem');
  process.exit(1);
} 