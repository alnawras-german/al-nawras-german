import { BrowserRouter } from 'react-router-dom'
import AuthProvider from '@/providers/AuthProvider'
import SettingsProvider from '@/providers/SettingsProvider'
import AppRoutes from '@/routes/AppRoutes.jsx'

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </SettingsProvider>
  )
}
