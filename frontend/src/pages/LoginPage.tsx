import React, { useState } from 'react'
import { Box, Typography, TextField, Button, Paper, alpha, IconButton } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu'
import { api } from '../utils/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import { ThemeToggle } from '../components/ThemeToggle'

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      const payload = JSON.parse(atob(data.access_token.split('.')[1]))
      const userRes = await api.get('/auth/me', { headers: { Authorization: `Bearer ${data.access_token}` } })
      setAuth(userRes.data, data.access_token, data.refresh_token)
      const role = payload.role
      if (['admin', 'manager'].includes(role)) navigate('/admin')
      else if (['staff', 'kitchen'].includes(role)) navigate('/kitchen')
      else navigate('/menu')
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: 2,
        position: 'relative',
      }}
    >
      {/* Top-left back */}
      <IconButton
        onClick={() => navigate('/')}
        sx={{ position: 'absolute', top: 16, left: 16, color: 'text.secondary' }}
        aria-label="Back"
      >
        <ArrowBackIcon />
      </IconButton>

      {/* Top-right theme toggle */}
      <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
        <ThemeToggle />
      </Box>

      <Paper
        component="form"
        onSubmit={handleLogin}
        elevation={2}
        sx={{
          p: { xs: 3, sm: 4 },
          width: '100%',
          maxWidth: 420,
          border: '1px solid',
          borderColor: (t) => alpha(t.palette.primary.main, 0.25),
          borderRadius: '6px',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
          <Box
            sx={{
              width: 44, height: 44, borderRadius: '6px',
              background: 'linear-gradient(135deg, #FF6B35, #E85520)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <RestaurantMenuIcon sx={{ fontSize: 22, color: '#fff' }} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>IKORO</Typography>
        </Box>
        <Typography color="text.secondary" sx={{ textAlign: 'center', mb: 4, fontSize: '0.9rem' }}>
          Staff & Management Portal
        </Typography>

        <TextField
          label="Email"
          type="email"
          fullWidth
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 2 }}
          required
          autoComplete="email"
        />
        <TextField
          label="Password"
          type="password"
          fullWidth
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 3 }}
          required
          autoComplete="current-password"
        />
        <Button type="submit" variant="contained" fullWidth size="large" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </Button>
      </Paper>
    </Box>
  )
}
