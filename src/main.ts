import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import './index.css'

import { Button, FormControl, setConfig, resourcesPlugin } from 'frappe-ui'
import { frappeCall, refreshCsrfToken } from '@/lib/frappe'

let app = createApp(App)
setConfig('resourceFetcher', frappeCall)
refreshCsrfToken()

app.use(router)
app.use(resourcesPlugin)

app.component('Button', Button)
app.component('FormControl', FormControl)
app.mount('#app')
