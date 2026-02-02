import { createRoot } from 'react-dom/client'
import { createInertiaApp } from '@inertiajs/react'
import { InertiaProgress } from '@inertiajs/progress'
import ApplicationLayout from '@/layouts/ApplicationLayout'
import '../styles/application.css'
import 'maplibre-gl/dist/maplibre-gl.css'

// Configure progress indicator
InertiaProgress.init({
  color: '#4F46E5',
  showSpinner: true,
})

// Resolve page components
const pages = import.meta.glob('../pages/**/*.tsx', { eager: true })

createInertiaApp({
  resolve: (name) => {
    const page = pages[`../pages/${name}.tsx`] as { default: React.ComponentType & { layout?: React.ComponentType } }
    if (!page) {
      throw new Error(`Page not found: ${name}`)
    }

    // Use the page's layout or default to ApplicationLayout
    const Component = page.default
    if (!Component.layout) {
      Component.layout = (page: React.ReactNode) => <ApplicationLayout>{page}</ApplicationLayout>
    }

    return Component
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />)
  },
})
