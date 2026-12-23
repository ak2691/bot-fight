import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // MIT and similar licences require their notice to ship with the bundled code; linked from /credits.
  build: { license: { fileName: 'third-party-licenses.txt' } },
  server: { fs: { allow: ['..'] } },
})
