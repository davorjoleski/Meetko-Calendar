import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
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
      mode === 'development' &&
      componentTagger(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    define: {
      // Ensure process.env is available during build for AWS compatibility
      'process.env': process.env,
    },
    envPrefix: ['VITE_'], // Only expose VITE_ prefixed environment variables
  };
});
