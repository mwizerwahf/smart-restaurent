import React, { useState } from 'react'
import {
  Box, Grid, Paper, Typography, Tabs, Tab, AppBar, Toolbar,
  Table, TableBody, TableCell, TableHead, TableRow, Button,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, alpha,
} from '@mui/material'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { LineChart } from '@mui/x-charts/LineChart'
import { api } from '../utils/api'
import { OrderStatusChip } from '../components/OrderStatusChip'
import toast from 'react-hot-toast'

export const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState(0)
  const qc = useQueryClient()

  const { data: summary } = useQuery({
    queryKey: ['daily-summary'],
    queryFn: () => api.get('/analytics/daily').then((r) => r.data),
  })

  const { data: revenue = [] } = useQuery({
    queryKey: ['revenue-30'],
    queryFn: () => api.get('/analytics/revenue', { params: { days: 30 } }).then((r) => r.data),
  })

  const { data: orders = [] } = useQuery({
    queryKey: ['active-orders'],
    queryFn: () => api.get('/orders/active').then((r) => r.data),
    refetchInterval: 20000,
  })

  const { data: inventory = [] } = useQuery({
    queryKey: ['low-stock'],
    queryFn: () => api.get('/inventory/low-stock').then((r) => r.data),
  })

  const StatCard = ({ label, value, color = 'primary.main' }: any) => (
    <Paper sx={{ p: 3, textAlign: 'center' }}>
      <Typography color="text.secondary" variant="body2">{label}</Typography>
      <Typography variant="h4" sx={{ fontWeight: 700, color, mt: 1 }}>{value}</Typography>
    </Paper>
  )

  return (
    <Box sx={{ minHeight: '100vh', background: '#1A1A1A' }}>
      <AppBar position="sticky" sx={{ background: '#1A1A1A', borderBottom: '1px solid rgba(201,168,76,0.2)' }}>
        <Toolbar>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main', flexGrow: 1 }}>
            Admin Dashboard
          </Typography>
        </Toolbar>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, pb: 1 }}>
          {['Overview', 'Orders', 'Menu', 'Inventory', 'Tables'].map((t, i) => (
            <Tab key={t} label={t} value={i} />
          ))}
        </Tabs>
      </AppBar>

      <Box sx={{ p: 3 }}>
        {tab === 0 && summary && (
          <>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} md={3}><StatCard label="Today's Orders" value={summary.total_orders} /></Grid>
              <Grid item xs={6} md={3}><StatCard label="Today's Revenue" value={`$${Number(summary.total_revenue).toFixed(2)}`} color="success.main" /></Grid>
              <Grid item xs={6} md={3}><StatCard label="Avg Order Value" value={`$${Number(summary.avg_order_value).toFixed(2)}`} /></Grid>
              <Grid item xs={6} md={3}><StatCard label="Low Stock Items" value={inventory.length} color={inventory.length > 0 ? 'error.main' : 'success.main'} /></Grid>
            </Grid>

            {revenue.length > 0 && (
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>Revenue – Last 30 Days</Typography>
                <LineChart
                  xAxis={[{ data: revenue.map((r: any) => r.date), scaleType: 'band' }]}
                  series={[{ data: revenue.map((r: any) => r.revenue), label: 'Revenue ($)', color: '#C9A84C' }]}
                  height={250}
                />
              </Paper>
            )}

            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Top Items Today</Typography>
              {summary.top_items.map((item: any) => (
                <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>{item.name}</Typography>
                  <Typography color="primary">{item.quantity} sold</Typography>
                </Box>
              ))}
            </Paper>
          </>
        )}

        {tab === 1 && (
          <Paper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Table</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>Time</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((o: any) => (
                  <TableRow key={o.id}>
                    <TableCell>#{o.id}</TableCell>
                    <TableCell>{o.table_id}</TableCell>
                    <TableCell><OrderStatusChip status={o.status} /></TableCell>
                    <TableCell>${Number(o.total).toFixed(2)}</TableCell>
                    <TableCell>{new Date(o.created_at).toLocaleTimeString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}

        {tab === 3 && (
          <Paper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Item ID</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Unit</TableCell>
                  <TableCell>Threshold</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inventory.map((inv: any) => (
                  <TableRow key={inv.id} sx={{ background: 'rgba(244,67,54,0.05)' }}>
                    <TableCell>{inv.menu_item_id}</TableCell>
                    <TableCell sx={{ color: 'error.main', fontWeight: 700 }}>{inv.quantity} {inv.unit}</TableCell>
                    <TableCell>{inv.unit}</TableCell>
                    <TableCell>{inv.low_stock_threshold}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
      </Box>
    </Box>
  )
}
