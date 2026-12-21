import { createRoot } from 'react-dom/client'
import { muat } from './data.js'
import '@fontsource/anton/latin-400.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-700.css'
import './style.css'
const root = createRoot(document.getElementById('root'))
muat().then(() => import('./App.jsx')).then(({ default: App }) => root.render(<App />))
  .catch(e => root.render(<p style={{ padding: 32 }}>Gagal memuat: {e.message}</p>))
