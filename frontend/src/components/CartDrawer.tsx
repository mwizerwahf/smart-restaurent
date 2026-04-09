import React, { useState } from 'react'
import {
  Drawer, Box, Typography, IconButton, Button, Divider,
  Select, MenuItem, FormControl, InputLabel,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import DeleteIcon from '@mui/icons-material/Delete'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import CloseIcon from '@mui/icons-material/Close'
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import { motion, AnimatePresence } from 'framer-motion'
import { useCartStore } from '../store/cartStore'
import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { formatRWF } from '../utils/currency'

const FALLBACK_IMAGES: Record<string, string> = {
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=80&q=60',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=80&q=60',
  salad: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=80&q=60',
  default: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=80&q=60',
}

function getThumb(name: string): string {
  const n = name.toLowerCase()
  for (const key of Object.keys(FALLBACK_IMAGES)) {
    if (n.includes(key)) return FALLBACK_IMAGES[key]
  }
  return FALLBACK_IMAGES.default
}

interface Props {
  open: boolean
  onClose: () => void
}

export const CartDrawer: React.FC<Props> = ({ open, onClose }) => {
  const { items, updateQty, removeItem, total, tableId, tableNumber, setTable, clear } = useCartStore()
  const navigate = useNavigate()
  const [placing, setPlacing] = useState(false)

  const { data: tables = [] } = useQuery({
    queryKey: ['tables'],
    queryFn: () => api.get('/tables').then((r) => r.data),
  })

  const placeOrder = async () => {
    if (!tableId) {
      toast.error('Please select a table first')
      return
    }
    setPlacing(true)
    try {
      const payload = {
        table_id: tableId,
        items: items.map((i) => ({ menu_item_id: i.id, quantity: i.quantity, notes: i.notes })),
      }
      const { data } = await api.post('/orders', payload)
      clear()
      onClose()
      toast.success('🎉 Order placed successfully!')
      navigate(`/order/${data.id}`)
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Failed to place order')
    } finally {
      setPlacing(false)
    }
  }

  const subtotal = total()
  const tax = subtotal * 0.1
  const grandTotal = subtotal + tax

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100vw', sm: 400 },
          bgcolor: 'background.default',
          borderLeft: '1px solid',
          borderColor: 'divider',
          display: 'flex', flexDirection: 'column',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2.5, py: 2,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex', alignItems: 'center', gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 40, height: 40, borderRadius: '6px',
            background: 'linear-gradient(135deg, #FF6B35, #E85520)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <ShoppingCartIcon sx={{ fontSize: 20, color: '#fff' }} />
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1 }}>Your Order</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {items.length} item{items.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Table selector */}
      <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <FormControl fullWidth size="small">
          <InputLabel>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <TableRestaurantIcon sx={{ fontSize: 16 }} /> Table
            </Box>
          </InputLabel>
          <Select
            value={tableId ?? ''}
            label="Table"
            onChange={(e) => {
              const id = e.target.value as number
              const match = tables.find((t: any) => t.id === id)
              if (match) setTable(match.id, match.table_number)
            }}
            sx={{ borderRadius: '4px' }}
            error={!tableId}
          >
            {tables.map((t: any) => (
              <MenuItem key={t.id} value={t.id}>Table {t.table_number}{t.location ? ` · ${t.location}` : ''}</MenuItem>
            ))}
          </Select>
        </FormControl>
        {!tableId && (
          <Typography variant="caption" sx={{ color: 'error.main', mt: 0.5, display: 'block' }}>
            ⚠ Select a table to place your order
          </Typography>
        )}
      </Box>

      {/* Items list */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2.5, py: 1.5 }}>
        {items.length === 0 ? (
          <Box sx={{ textAlign: 'center', mt: 8 }}>
            <ShoppingCartIcon sx={{ fontSize: 64, color: 'rgba(255,107,53,0.2)', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Your cart is empty
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Add some delicious items from the menu
            </Typography>
            <Button variant="outlined" color="primary" sx={{ mt: 3 }} onClick={onClose}>
              Browse Menu
            </Button>
          </Box>
        ) : (
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                transition={{ duration: 0.25 }}
              >
                <Box
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    py: 1.5, borderBottom: '1px solid', borderColor: 'divider',
                  }}
                >
                  {/* Thumbnail */}
                  <Box
                    component="img"
                    src={getThumb(item.name)}
                    alt={item.name}
                    sx={{ width: 52, height: 52, borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }}
                    onError={(e: any) => { e.target.src = FALLBACK_IMAGES.default }}
                  />
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
                      {formatRWF(item.price * item.quantity)}
                    </Typography>
                  </Box>
                  {/* Qty controls */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                    <IconButton
                      size="small"
                      onClick={() => updateQty(item.id, item.quantity - 1)}
                      sx={{ width: 26, height: 26, background: 'rgba(255,107,53,0.1)', color: 'primary.main' }}
                    >
                      <RemoveIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                    <Typography sx={{ minWidth: 22, textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
                      {item.quantity}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => updateQty(item.id, item.quantity + 1)}
                      sx={{ width: 26, height: 26, background: 'rgba(255,107,53,0.1)', color: 'primary.main' }}
                    >
                      <AddIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => removeItem(item.id)}
                      sx={{ width: 26, height: 26, color: 'error.main', ml: 0.5 }}
                    >
                      <DeleteIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                </Box>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </Box>

      {/* Summary & checkout */}
      {items.length > 0 && (
        <Box
          sx={{
            px: 2.5, py: 2.5,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Subtotal</Typography>
            <Typography variant="body2">{formatRWF(subtotal)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Tax (10%)</Typography>
            <Typography variant="body2">{formatRWF(tax)}</Typography>
          </Box>
          <Divider sx={{ mb: 1.5, borderColor: 'rgba(255,107,53,0.15)' }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Total</Typography>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
              {formatRWF(grandTotal)}
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={placing || !tableId}
            onClick={placeOrder}
            startIcon={<ReceiptLongIcon />}
            sx={{ py: 1.5, fontSize: '1rem' }}
          >
            {placing ? 'Placing Order…' : !tableId ? 'Select a Table First' : `Place Order • ${formatRWF(grandTotal)}`}
          </Button>
        </Box>
      )}
    </Drawer>
  )
}
