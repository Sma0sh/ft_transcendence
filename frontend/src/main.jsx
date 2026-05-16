import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google'

createRoot(document.getElementById('root')).render(
<GoogleOAuthProvider clientId="946874993488-osueo2g9cnsndc8go16kui27ejbj25vg.apps.googleusercontent.com">
    <StrictMode>
    <App />
  </StrictMode>
  </GoogleOAuthProvider>,
)