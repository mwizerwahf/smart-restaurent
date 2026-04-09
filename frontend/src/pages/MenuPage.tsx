import React, { useState, useEffect } from 'react'
import {
  Box, Grid, Typography, Tabs, Tab, Badge, IconButton,
  AppBar, Toolbar, CircularProgress, Container,
  Chip, TextField, InputAdornment, Button,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Select, MenuItem, FormControl, InputLabel, useMediaQuery, useTheme,
} from '@mui/material'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import SearchIcon from '@mui/icons-material/Search'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant'
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu'
import CloseIcon from '@mui/icons-material/Close'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '../utils/api'
import { MenuCard } from '../components/MenuCard'
import { CartDrawer } from '../components/CartDrawer'
import { useCartStore } from '../store/cartStore'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '../components/ThemeToggle'

export const MenuPage: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [cartOpen, setCartOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<number | false>(false)
  const [search, setSearch] = useState('')
  const [tableDialog, setTableDialog] = useState(false)
  const [selectedTableId, setSelectedTableId] = useState<number | ''>('')
  const cartItems = useCartStore((s) => s.items)
  const tableId = useCartStore((s) => s.tableId)
  const tableNumber = useCartStore((s) => s.tableNumber)
  const setTable = useCartStore((s) => s.setTable)
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const [cartBounce, setCartBounce] = useState(false)
  const prevCount = React.useRef(0)
  const totalQty = cartItems.reduce((s, i) => s + i.quantity, 0)

  const { data: tables = [] } = useQuery({
    queryKey: ['tables'],
    queryFn: () => api.get('/tables').then((r) => r.data),
  })

  useEffect(() => {
    if (tables.length === 0) return
    const tableParam = params.get('table')
    if (tableParam) {
      const match = tables.find((t: any) => t.table_number === tableParam)
      if (match) setTable(match.id, match.table_number)
      else if (!tableId) setTableDialog(true)
    } else if (!tableId) {
      setTableDialog(true)
    }
  }, [tables, params])

  useEffect(() => {
    if (totalQty > prevCount.current) {
      setCartBounce(true)
      setTimeout(() => setCartBounce(false), 550)
    }
    prevCount.current = totalQty
  }, [totalQty])

  const { data: categories = [], isLoading: catLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/menu/categories').then((r) => r.data),
  })

  const { data: items = [], isLoading: itemsLoading } = useQuery({
    queryKey: ['menu-items', activeCategory],
    queryFn: () =>
      api.get('/menu/items', { params: activeCategory ? { category_id: activeCategory } : {} }).then((r) => r.data),
  })

  const filtered = items.filter((item: any) =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.description?.toLowerCase().includes(search.toLowerCase())
  )

  const handleTableConfirm = () => {
    if (selectedTableId !== '') {
      const match = tables.find((t: any) => t.id === selectedTableId)
      if (match) setTable(match.id, match.table_number)
      setTableDialog(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: { xs: 10, sm: 6 } }}>

      {/* ── TABLE DIALOG ── */}
      <Dialog
        open={tableDialog}
        onClose={() => {}}
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: '8px' },
            p: 0,
            width: { sm: 360 },
            border: { sm: '1px solid rgba(255,107,53,0.25)' },
            m: { xs: 0, sm: 2 },
          },
        }}
      >
        <Box
          sx={{
            px: 3, pt: { xs: 6, sm: 3 }, pb: 2,
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 52, height: 52, borderRadius: '8px',
              background: 'linear-gradient(135deg, #FF6B35, #E85520)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mb: 2,
            }}
          >
            <TableRestaurantIcon sx={{ fontSize: 26, color: '#fff' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Select Your Table</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Choose your table number to start ordering
          </Typography>
        </Box>
        <DialogContent sx={{ px: 3, py: 2.5 }}>
          <FormControl fullWidth>
            <InputLabel>Table Number</InputLabel>
            <Select
              value={selectedTableId}
              label="Table Number"
              onChange={(e) => setSelectedTableId(e.target.value as number)}
            >
              {tables.map((t: any) => (
                <MenuItem key={t.id} value={t.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <TableRestaurantIcon fontSize="small" sx={{ color: 'primary.main' }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>Table {t.table_number}</Typography>
                      {t.location && (
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t.location}</Typography>
                      )}
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 0 }}>
          <Button
            variant="contained" fullWidth size="large"
            disabled={selectedTableId === ''}
            onClick={handleTableConfirm}
          >
            Confirm Table
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── APP BAR ── */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: (t: any) => t.palette.mode === 'dark' ? 'rgba(26,26,26,0.94)' : 'rgba(245,243,239,0.94)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar
          sx={{
            gap: 1,
            px: { xs: 1.5, sm: 2.5 },
            minHeight: { xs: 56, sm: 64 },
          }}
        >
          <IconButton
            onClick={() => navigate('/')}
            size="small"
            sx={{ color: 'text.secondary', mr: 0.5 }}
            aria-label="Back to home"
          >
            <ArrowBackIcon fontSize="small" />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1, minWidth: 0 }}>
            <Box
              sx={{
                width: 30, height: 30,
                borderRadius: '5px',
                background: 'linear-gradient(135deg, #FF6B35, #E85520)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <RestaurantMenuIcon sx={{ fontSize: 16, color: '#fff' }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 800, lineHeight: 1.1, fontSize: { xs: '0.95rem', sm: '1.05rem' }, whiteSpace: 'nowrap' }}
              >
                IKORO Resort
              </Typography>
              {tableNumber && (
                <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600, lineHeight: 1 }}>
                  Table {tableNumber}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Table chip — desktop only */}
          {tableNumber && (
            <Chip
              icon={<TableRestaurantIcon sx={{ fontSize: '13px !important' }} />}
              label={`Table ${tableNumber}`}
              size="small"
              color="primary"
              onClick={() => setTableDialog(true)}
              sx={{ display: { xs: 'none', sm: 'flex' }, cursor: 'pointer', borderRadius: '4px' }}
            />
          )}

          <ThemeToggle />

          {/* Cart button */}
          <motion.div animate={cartBounce ? { scale: [1, 1.3, 0.92, 1.08, 1] } : {}} transition={{ duration: 0.45 }}>
            <IconButton
              onClick={() => setCartOpen(true)}
              aria-label={`Cart, ${totalQty} items`}
              sx={{
                borderRadius: '6px',
                background: totalQty > 0 ? 'linear-gradient(135deg, #FF6B35, #E85520)' : 'rgba(255,107,53,0.08)',
                color: totalQty > 0 ? '#fff' : 'primary.main',
                width: 40, height: 40,
                '&:hover': { background: 'linear-gradient(135deg, #E85520, #C94010)', color: '#fff' },
                transition: 'all 0.2s',
              }}
            >
              <Badge badgeContent={totalQty} color="error" max={99}>
                <ShoppingCartIcon fontSize="small" />
              </Badge>
            </IconButton>
          </motion.div>
        </Toolbar>

        {/* Search */}
        <Box sx={{ px: { xs: 1.5, sm: 2.5 }, pb: 1.5 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search dishes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearch('')} sx={{ color: 'text.secondary' }}>
                    <CloseIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
              sx: { borderRadius: '4px', bgcolor: 'action.hover', fontSize: '0.88rem' },
            }}
          />
        </Box>

        {/* Category tabs */}
        {!catLoading && (
          <Tabs
            value={activeCategory}
            onChange={(_, v) => setActiveCategory(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: { xs: 1, sm: 2 }, pb: 0.5, minHeight: 38 }}
          >
            <Tab label="All" value={false} sx={{ minHeight: 36, py: 0, px: { xs: 1.5, sm: 2 }, fontSize: '0.82rem' }} />
            {categories.map((c: any) => (
              <Tab
                key={c.id} label={c.name} value={c.id}
                sx={{ minHeight: 36, py: 0, px: { xs: 1.5, sm: 2 }, fontSize: '0.82rem' }}
              />
            ))}
          </Tabs>
        )}
      </AppBar>

      {/* ── CONTENT ── */}
      <Container maxWidth="lg" sx={{ pt: { xs: 2, sm: 3 }, px: { xs: 1.5, sm: 2.5 } }}>

        {/* No-table banner */}
        {!tableId && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            <Box
              onClick={() => setTableDialog(true)}
              sx={{
                mb: 2.5, p: { xs: 1.5, sm: 2 },
                borderRadius: '6px',
                cursor: 'pointer',
                background: 'rgba(255,107,53,0.08)',
                border: '1px solid rgba(255,107,53,0.35)',
                display: 'flex', alignItems: 'center', gap: 1.5,
              }}
            >
              <TableRestaurantIcon sx={{ color: 'primary.main', fontSize: 20, flexShrink: 0 }} />
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  No table selected
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Tap to select your table before ordering
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700, flexShrink: 0 }}>
                Select →
              </Typography>
            </Box>
          </motion.div>
        )}

        {/* Section header */}
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: '1rem', sm: '1.15rem' } }}>
              {search
                ? `Results for "${search}"`
                : activeCategory
                  ? categories.find((c: any) => c.id === activeCategory)?.name
                  : 'All Dishes'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {filtered.length} item{filtered.length !== 1 ? 's' : ''}
            </Typography>
          </Box>
          {search && (
            <Button size="small" onClick={() => { setSearch(''); setActiveCategory(false) }}
              sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
              Clear
            </Button>
          )}
        </Box>

        {/* Grid */}
        {itemsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
            <CircularProgress color="primary" size={40} />
          </Box>
        ) : filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', mt: 10 }}>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>No items found</Typography>
            <Button sx={{ mt: 2 }} onClick={() => { setSearch(''); setActiveCategory(false) }}>
              Clear filters
            </Button>
          </Box>
        ) : (
          <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }}>
            <AnimatePresence>
              {filtered.map((item: any, i: number) => (
                <Grid item xs={6} sm={4} md={3} key={item.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: Math.min(i * 0.035, 0.25) }}
                    style={{ height: '100%' }}
                  >
                    <MenuCard item={item} />
                  </motion.div>
                </Grid>
              ))}
            </AnimatePresence>
          </Grid>
        )}
      </Container>

      {/* ── FOOTER ── */}
      <Box
        sx={{
          mt: 8, py: { xs: 2.5, sm: 3 },
          bgcolor: 'background.paper',
          borderTop: '1px solid',
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 0.5 }}>
          <Box
            sx={{
              width: 22, height: 22, borderRadius: '4px',
              background: 'linear-gradient(135deg, #FF6B35, #E85520)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <RestaurantMenuIcon sx={{ fontSize: 12, color: '#fff' }} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.82rem' }}>IKORO Resort</Typography>
        </Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
          © 2024 IKORO Resort Restaurant Management System
        </Typography>
      </Box>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* ── MOBILE STICKY CART BAR ── */}
      <AnimatePresence>
        {totalQty > 0 && !cartOpen && (
          <motion.div
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 72, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            style={{
              position: 'fixed',
              bottom: 0, left: 0, right: 0,
              zIndex: 1200,
              display: isMobile ? 'block' : 'none',
            }}
          >
            <Box
              onClick={() => setCartOpen(true)}
              sx={{
                mx: 0,
                background: 'linear-gradient(135deg, #FF6B35, #E85520)',
                px: 3, py: 1.75,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 -4px 24px rgba(255,107,53,0.35)',
                // safe area for notched phones
                pb: 'calc(14px + env(safe-area-inset-bottom))',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 28, height: 28, borderRadius: '4px',
                    background: 'rgba(255,255,255,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <ShoppingCartIcon sx={{ fontSize: 16, color: '#fff' }} />
                </Box>
                <Typography sx={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>
                  {totalQty} item{totalQty !== 1 ? 's' : ''} in cart
                </Typography>
              </Box>
              <Typography sx={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>
                View Cart →
              </Typography>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  )
}
