import vue from '@vitejs/plugin-vue'
import frappeui from 'frappe-ui/vite'
import path from 'path'
import { defineConfig, loadEnv } from 'vite'

const FRAPPE_SITE = process.env.VITE_FRAPPE_SITE || 'mysite.local'
const FRAPPE_PORT = 8000
const FRONTEND_ROUTE = '/portal'
const SALES_MGMT_ROOT = path.resolve(__dirname, '../../apps/sales_mgmt/sales_mgmt')

/** Force correct Frappe site on proxied API requests (avoid localhost site 500) */
function frappeSiteHeaders() {
  return {
    name: 'frappe-site-headers',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (
          req.url?.startsWith('/api') ||
          req.url?.startsWith('/assets') ||
          req.url?.startsWith('/printview')
        ) {
          req.headers['x-frappe-site-name'] = FRAPPE_SITE
          req.headers.host = FRAPPE_SITE
        }
        next()
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  loadEnv(mode, process.cwd(), '')
  return {
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
    plugins: [
      vue(),
      frappeui({
        frontendRoute: FRONTEND_ROUTE,
        frappeProxy: false,
        lucideIcons: true,
        buildConfig: {
          outDir: path.join(SALES_MGMT_ROOT, 'public/portal'),
          indexHtmlPath: path.join(SALES_MGMT_ROOT, 'www/portal.html'),
          baseUrl: '/assets/sales_mgmt/portal/',
          emptyOutDir: true,
          sourcemap: false,
        },
      }),
      frappeSiteHeaders(),
    ],
    server: {
      port: 5173,
      allowedHosts: true,
      proxy: {
        '^/(api|assets|files|private|printview)': {
          target: `http://127.0.0.1:${FRAPPE_PORT}`,
          changeOrigin: true,
          configure(proxy) {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('Host', FRAPPE_SITE)
              proxyReq.setHeader('X-Frappe-Site-Name', FRAPPE_SITE)
            })
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        'tailwind.config.js': path.resolve(__dirname, 'tailwind.config.js'),
      },
    },
    optimizeDeps: {
      exclude: ['frappe-ui'],
      include: [
        'frappe-ui > feather-icons',
        'tailwind.config.js',
        'engine.io-client',
        'highlight.js/lib/core',
      ],
    },
  }
})
