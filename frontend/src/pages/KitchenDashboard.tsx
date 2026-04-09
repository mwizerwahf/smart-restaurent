import React, { useCallback, useState } from 'react'
import {
  Box, Grid, Paper, Typography, Chip, Button, Select, MenuItem,
  FormControl, InputLabel, AppBar, Toolbar, CircularProgress,
} from '@mui/material'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { OrderStatusChip } from '../components/OrderStatusChip'
import { useWebSocket } from '../hooks/useWebSocket'
import toast from 'react-hot-toast'

const NEXT_STATUS: Record<string, string> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'delivered',
}

export const KitchenDashboard: React.FC = () => {
  const qc = useQueryClient()

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['active-orders'],
    queryFn: () => api.get('/orders/active').then((r) => r.data),
    refetchInterval: 15000,
  })

  const onMessage = useCallback(
    (msg: any) => {
      if (['new_order', 'status_update'].includes(msg.event)) {
        qc.invalidateQueries({ queryKey: ['active-orders'] })
        if (msg.event === 'new_order') toast.success('New order received!')
      }
    },
    [qc]
  )

  useWebSocket('/ws/kitchen', onMessage)

  const advance = async (orderId: number, currentStatus: string) => {
    const next = NEXT_STATUS[currentStatus]
    if (!next) return
    try {
      await api.patch(`/orders/${orderId}/status`, { status: next })
      qc.invalidateQueries({ queryKey: ['active-orders'] })
    } catch {
      toast.error('Failed to update status')
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', background: '#1A1A1A' }}>
      <AppBar position="sticky" sx={{ background: '#1A1A1A', borderBottom: '1px solid rgba(201,168,76,0.2)' }}>
        <Toolbar>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
            Kitchen Dashboard
          </Typography>
          <Chip label={`${orders.length} active`} color="warning" sx={{ ml: 2 }} />
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 3 }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={2}>
            {orders.map((order: any) => (
              <Grid item xs={12} sm={6} md={4} key={order.id}>
                <Paper sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="h6">Order #{order.id}</Typography>
                    <OrderStatusChip status={order.status} />
                  </Box>
                  <Typography color="text.secondary" sx={{ mb: 1 }}>Table {order.table_id}</Typography>
                  {order.items.map((item: any) => (
                    <Typography key={item.id} variant="body2">
                      {item.quantity}× Item #{item.menu_item_id}
                      {item.notes && <span style={{ color: '#C9A84C' }}> — {item.notes}</span>}
                    </Typography>
                  ))}
                  {order.special_instructions && (
                    <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
                      ⚠ {order.special_instructions}
                    </Typography>
                  )}
                  {NEXT_STATUS[order.status] && (
                    <Button
                      variant="contained"
                      size="small"
                      fullWidth
                      sx={{ mt: 2 }}
                      onClick={() => advance(order.id, order.status)}
                    >
                      Mark as {NEXT_STATUS[order.status]}
                    </Button>
                  )}
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Box>
  )
}
