import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { IkoroThemeProvider } from './theme/ThemeContext'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { MenuPage } from './pages/MenuPage'
import { OrderTrackingPage } from './pages/OrderTrackingPage'
import { KitchenDashboard } from './pages/KitchenDashboard'
import { AdminDashboard } from './pages/AdminDashboard'
import { ProtectedRoute } from './components/ProtectedRoute'

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 30000, retry: 1 } } })

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <IkoroThemeProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#242424', color: '#FAF7F0', border: '1px solid rgba(255,107,53,0.3)' },
          }}
        />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/order/:orderId" element={<OrderTrackingPage />} />
            <Route
              path="/kitchen"
              element={
                <ProtectedRoute roles={['staff', 'kitchen', 'manager', 'admin']}>
                  <KitchenDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin', 'manager']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </IkoroThemeProvider>
    </QueryClientProvider>
  )
}
