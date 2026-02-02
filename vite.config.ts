import { defineConfig } from 'vite'
import RubyPlugin from 'vite-plugin-ruby'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    RubyPlugin(),
    react(),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'app/frontend'),
      '@components': resolve(__dirname, 'app/frontend/components'),
      '@pages': resolve(__dirname, 'app/frontend/pages'),
      '@lib': resolve(__dirname, 'app/frontend/lib'),
      '@hooks': resolve(__dirname, 'app/frontend/hooks'),
      '@types': resolve(__dirname, 'app/frontend/types'),
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      '@inertiajs/react',
      'maplibre-gl',
      'react-map-gl',
      'three',
      '@react-three/fiber',
      '@react-three/drei',
    ],
  },
})
