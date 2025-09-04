import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Check if SSL certificates exist for HTTPS
  const httpsConfig = (() => {
    try {
      const keyPath = path.resolve(__dirname, 'localhost-key.pem');
      const certPath = path.resolve(__dirname, 'localhost.pem');
      
      if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
        return {
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
        };
      }
    } catch (error) {
      console.log('HTTPS certificates not found, falling back to HTTP');
    }
    return undefined;
  })();

  return {
    server: {
      host: "::",
      port: 8080,
      https: httpsConfig,
    },
    plugins: [
      react(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          // Copy .htaccess and other hidden files
          assetFileNames: (assetInfo) => {
            if (assetInfo.name === '.htaccess') {
              return '.htaccess'
            }
            return 'assets/[name]-[hash][extname]'
          }
        }
      }
    },
    define: {
      // Ensure process.env is available during build
      'process.env': process.env,
      // Explicitly inject environment variables for production builds
      'process.env.SUPABASE_URL': JSON.stringify(process.env.SUPABASE_URL),
      'process.env.SUPABASE_ANON_KEY': JSON.stringify(process.env.SUPABASE_ANON_KEY),
      'process.env.GOOGLE_CALENDAR_CLIENT_ID': JSON.stringify(process.env.GOOGLE_CALENDAR_CLIENT_ID),
      'process.env.SLACK_BOT_TOKEN': JSON.stringify(process.env.SLACK_BOT_TOKEN),
    },
    envPrefix: ['VITE_'], // Only expose VITE_ prefixed environment variables
  };
});
