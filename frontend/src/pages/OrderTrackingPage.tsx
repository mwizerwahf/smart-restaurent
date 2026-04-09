import React, { useCallback, useState } from 'react'
import { Box, Typography, Paper, Chip, Button, Divider, CircularProgress, IconButton, Container } from '@mui/material'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu'
import { api } from '../utils/api'
import { OrderStatusChip } from '../components/OrderStatusChip'
import { useWebSocket } from '../hooks/useWebSocket'
import { ThemeToggle } from '../components/ThemeToggle'
import { formatRWF } from '../utils/currency'

export const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>()
  const qc = useQueryClient()
  const navigate = useNavigate()

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => api.get(`/orders/${orderId}`).then((r) => r.data),
    refetchInterval: 30000,
  })

  const onMessage = useCallback(
    (msg: any) => {
      if (msg.event === 'status_update') {
        qc.invalidateQueries({ queryKey: ['order', orderId] })
      }
    },
    [orderId, qc]
  )

  useWebSocket(`/ws/order/${orderId ?? '0'}`, onMessage)

  if (isLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress color="primary" /></Box>
  if (!order) return <Box sx={{ p: 4, textAlign: 'center' }}><Typography>Order not found</Typography><Button onClick={() => navigate('/menu')} sx={{ mt: 2 }}>Back to Menu</Button></Box>

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box
        sx={{
          px: { xs: 2, sm: 3 }, py: 2,
          bgcolor: 'background.paper', backdropFilter: 'blur(16px)',
          borderBottom: '1px solid', borderColor: 'divider',
          display: 'flex', alignItems: 'center', gap: 1.5,
          position: 'sticky', top: 0, zIndex: 10,
        }}
      >
        <IconButton onClick={() => navigate('/menu')} sx={{ color: 'text.secondary' }}>
          <ArrowBackIcon />
        </IconButton>
        <Box
          sx={{
            width: 34, height: 34, borderRadius: '6px',
            background: 'linear-gradient(135deg, #FF6B35, #E85520)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <RestaurantMenuIcon sx={{ fontSize: 18, color: '#fff' }} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 700, flexGrow: 1 }}>Order Tracking</Typography>
        <ThemeToggle />
      </Box>

      <Container maxWidth="sm" sx={{ py: 4, px: { xs: 2, sm: 3 } }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 3, color: 'primary.main' }}>
          Order #{order.id}
        </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Status</Typography>
          <OrderStatusChip status={order.status} />
        </Box>
        <Typography color="text.secondary">Table {order.table_id}</Typography>
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Items</Typography>
        {order.items.map((item: any) => (
          <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography>{item.quantity}× Item #{item.menu_item_id}</Typography>
            <Typography>{formatRWF(item.subtotal)}</Typography>
          </Box>
        ))}
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6">Total</Typography>
          <Typography variant="h6" color="primary">{formatRWF(order.total)}</Typography>
        </Box>
      </Paper>

      <Button
        variant="outlined"
        color="primary"
        fullWidth
        onClick={() => navigate('/menu')}
        sx={{ mt: 2 }}
      >
        ← Back to Menu
      </Button>
      </Container>

      {/* Footer */}
      <Box sx={{ mt: 6, py: 3, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>© 2024 IKORO Resort Restaurant Management System</Typography>
      </Box>
    </Box>
  )
}
