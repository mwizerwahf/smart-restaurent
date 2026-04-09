import React, { useEffect, useState } from 'react'
import { Box, Typography, Button, Container, Grid, Chip, useMediaQuery, useTheme } from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu'
import LocalDiningIcon from '@mui/icons-material/LocalDining'
import StarIcon from '@mui/icons-material/Star'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import { ThemeToggle } from '../components/ThemeToggle'

const FOOD_IMAGES = [
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80',
]

const FEATURES = [
  { icon: <LocalDiningIcon />, title: 'Fresh & Delicious', desc: 'Crafted with premium ingredients daily' },
  { icon: <AccessTimeIcon />, title: 'Fast Service', desc: 'Live order tracking from kitchen to table' },
  { icon: <StarIcon />, title: 'Top Rated', desc: '5-star resort dining experience' },
]

const DISHES = [
  { img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80', name: 'Gourmet Burger', price: 'RWF 18,000' },
  { img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80', name: 'Wood-fired Pizza', price: 'RWF 22,000' },
  { img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&q=80', name: 'Fresh Salad Bowl', price: 'RWF 14,000' },
  { img: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80', name: "Chef's Special", price: 'RWF 28,000' },
]

export const LandingPage: React.FC = () => {
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [imgIndex, setImgIndex] = useState(0)
  const [splash, setSplash] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const t = setInterval(() => setImgIndex((i) => (i + 1) % FOOD_IMAGES.length), 3500)
    return () => clearInterval(t)
  }, [])

  return (
    <AnimatePresence mode="wait">
      {splash ? (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'linear-gradient(160deg, #FF6B35 0%, #C94010 100%)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Box
                sx={{
                  width: 88, height: 88,
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.18)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  mx: 'auto', mb: 3,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                }}
              >
                <RestaurantMenuIcon sx={{ fontSize: 48, color: '#fff' }} />
              </Box>
              <Typography variant="h2" sx={{ color: '#fff', fontWeight: 800, letterSpacing: '-0.02em' }}>
                IKORO
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '1rem', mt: 0.5, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Resort Restaurant
              </Typography>
            </Box>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            <Box sx={{ display: 'flex', gap: 1, mt: 6 }}>
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.18 }}
                  style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.65)' }}
                />
              ))}
            </Box>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', overflowX: 'hidden' }}>

            {/* ── NAV ── */}
            <Box
              component={motion.div}
              initial={{ y: -56, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05, duration: 0.4 }}
              sx={{
                position: 'sticky', top: 0, zIndex: 100,
                background: (t: any) => t.palette.mode === 'dark' ? 'rgba(26,26,26,0.9)' : 'rgba(245,243,239,0.92)',
                backdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(255,107,53,0.12)',
                px: { xs: 2, sm: 3, md: 6 },
                py: { xs: 1.5, sm: 2 },
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 34, height: 34,
                    borderRadius: '6px',
                    background: 'linear-gradient(135deg, #FF6B35, #E85520)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <RestaurantMenuIcon sx={{ fontSize: 18, color: '#fff' }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                  IKORO
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ThemeToggle />
                <Button
                  variant="outlined" color="primary" size="small"
                  onClick={() => navigate('/login')}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  Staff Login
                </Button>
                <Button variant="contained" color="primary" size="small" onClick={() => navigate('/menu?table=T01')}>
                  {isMobile ? 'Order' : 'Order Now'}
                </Button>
              </Box>
            </Box>

            {/* ── HERO ── */}
            <Container maxWidth="lg" sx={{ pt: { xs: 5, sm: 8, md: 10 }, pb: { xs: 5, md: 8 }, px: { xs: 2, sm: 3 } }}>
              <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">

                {/* Text side */}
                <Grid item xs={12} md={6} order={{ xs: 2, md: 1 }}>
                  <motion.div initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.5 }}>
                    <Chip
                      label="🍽️ Resort Fine Dining"
                      color="primary"
                      size="small"
                      sx={{ mb: 2.5, fontSize: '0.78rem' }}
                    />
                    <Typography
                      variant="h1"
                      sx={{
                        fontSize: { xs: '2.2rem', sm: '3rem', md: '3.6rem' },
                        lineHeight: 1.08, mb: 2, color: 'text.primary',
                      }}
                    >
                      Your Favorite<br />
                      <Box component="span" sx={{ color: 'primary.main' }}>Meals,</Box>
                      {' '}Delivered Fresh
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ color: 'text.secondary', fontSize: { xs: '0.95rem', sm: '1.05rem' }, mb: 4, maxWidth: 440, lineHeight: 1.7 }}
                    >
                      World-class chefs, real-time order tracking, and resort-quality service — all from your table.
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                      <Button
                        variant="contained" color="primary" size="large"
                        onClick={() => navigate('/menu?table=T01')}
                        sx={{ flex: { xs: 1, sm: 'none' }, minWidth: 140 }}
                      >
                        Get Started →
                      </Button>
                      <Button
                        variant="outlined" color="primary" size="large"
                        onClick={() => navigate('/login')}
                        sx={{ flex: { xs: 1, sm: 'none' }, minWidth: 140 }}
                      >
                        Staff Portal
                      </Button>
                    </Box>

                    {/* Stats row */}
                    <Box
                      sx={{
                        display: 'flex', gap: { xs: 3, sm: 4 }, mt: 5,
                        pt: 4, borderTop: '1px solid', borderColor: 'divider',
                      }}
                    >
                      {[['500+', 'Menu Items'], ['4.9★', 'Rating'], ['15 min', 'Avg. Service']].map(([val, label]) => (
                        <Box key={label}>
                          <Typography
                            variant="h5"
                            sx={{ fontWeight: 800, color: 'primary.main', fontSize: { xs: '1.2rem', sm: '1.4rem' } }}
                          >
                            {val}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.2 }}>
                            {label}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </motion.div>
                </Grid>

                {/* Image carousel */}
                <Grid item xs={12} md={6} order={{ xs: 1, md: 2 }}>
                  <motion.div initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
                    <Box
                      sx={{
                        position: 'relative',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        aspectRatio: { xs: '16/9', sm: '4/3', md: '1/1' },
                        maxWidth: { xs: '100%', md: 480 },
                        mx: 'auto',
                      }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={imgIndex}
                          src={FOOD_IMAGES[imgIndex]}
                          alt="food"
                          initial={{ opacity: 0, scale: 1.06 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.6 }}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      </AnimatePresence>
                      <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,26,26,0.55) 0%, transparent 55%)' }} />

                      {/* Floating badge */}
                      <Box
                        sx={{
                          position: 'absolute', bottom: 16, left: 16,
                          background: 'rgba(26,26,26,0.88)', backdropFilter: 'blur(10px)',
                          borderRadius: '6px', px: 1.5, py: 1,
                          border: '1px solid rgba(255,107,53,0.25)',
                        }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#fff', fontSize: '0.82rem' }}>
                          🔥 Popular Today
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Order now & track live
                        </Typography>
                      </Box>

                      {/* Dot indicators */}
                      <Box sx={{ position: 'absolute', bottom: 20, right: 16, display: 'flex', gap: 0.7 }}>
                        {FOOD_IMAGES.map((_, i) => (
                          <Box
                            key={i}
                            onClick={() => setImgIndex(i)}
                            sx={{
                              width: i === imgIndex ? 18 : 6, height: 6,
                              borderRadius: '2px',
                              background: i === imgIndex ? '#FF6B35' : 'rgba(255,255,255,0.35)',
                              cursor: 'pointer', transition: 'all 0.25s',
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </motion.div>
                </Grid>
              </Grid>
            </Container>

            {/* ── FEATURES ── */}
            <Box sx={{ bgcolor: 'background.paper', py: { xs: 5, md: 8 }, borderTop: '1px solid', borderColor: 'divider' }}>
              <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
                <Typography variant="h4" sx={{ textAlign: 'center', mb: 0.75, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                  Why Choose <Box component="span" sx={{ color: 'primary.main' }}>IKORO?</Box>
                </Typography>
                <Typography sx={{ textAlign: 'center', color: 'text.secondary', mb: { xs: 4, md: 5 }, fontSize: '0.95rem' }}>
                  Experience resort dining like never before
                </Typography>
                <Grid container spacing={{ xs: 2, sm: 3 }}>
                  {FEATURES.map((f, i) => (
                    <Grid item xs={12} sm={4} key={f.title}>
                      <motion.div
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.08 * i + 0.3 }}
                      >
                        <Box
                          sx={{
                            p: { xs: 2.5, sm: 3 },
                            borderRadius: '6px',
                            border: '1px solid rgba(255,107,53,0.12)',
                            bgcolor: 'background.default',
                            display: 'flex',
                            flexDirection: { xs: 'row', sm: 'column' },
                            alignItems: { xs: 'center', sm: 'flex-start' },
                            gap: { xs: 2, sm: 0 },
                            transition: 'border-color 0.25s, box-shadow 0.25s',
                            '&:hover': {
                              borderColor: 'rgba(255,107,53,0.35)',
                              boxShadow: '0 8px 28px rgba(255,107,53,0.1)',
                            },
                          }}
                        >
                          <Box
                            sx={{
                              width: 44, height: 44,
                              borderRadius: '6px',
                              mb: { xs: 0, sm: 2 },
                              background: 'rgba(255,107,53,0.12)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: 'primary.main', flexShrink: 0,
                            }}
                          >
                            {f.icon}
                          </Box>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.4, fontSize: { xs: '1rem', sm: '1.1rem' } }}>
                              {f.title}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                              {f.desc}
                            </Typography>
                          </Box>
                        </Box>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              </Container>
            </Box>

            {/* ── POPULAR DISHES ── */}
            <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 }, px: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', mb: 3 }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.4, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                    Popular <Box component="span" sx={{ color: 'primary.main' }}>Dishes</Box>
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Handpicked favourites from our guests
                  </Typography>
                </Box>
                <Button
                  variant="outlined" color="primary" size="small"
                  onClick={() => navigate('/menu?table=T01')}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' }, flexShrink: 0 }}
                >
                  View All
                </Button>
              </Box>

              <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                {DISHES.map((dish, i) => (
                  <Grid item xs={6} sm={3} key={dish.name}>
                    <motion.div
                      initial={{ y: 24, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.08 * i + 0.15 }}
                      whileHover={{ y: -4 }}
                    >
                      <Box
                        onClick={() => navigate('/menu?table=T01')}
                        sx={{
                          borderRadius: '6px',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          border: '1px solid rgba(255,107,53,0.1)',
                          bgcolor: 'background.paper',
                          transition: 'box-shadow 0.25s, border-color 0.25s',
                          '&:hover': {
                            boxShadow: '0 6px 24px rgba(255,107,53,0.18)',
                            borderColor: 'rgba(255,107,53,0.3)',
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={dish.img}
                          alt={dish.name}
                          sx={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block' }}
                        />
                        <Box sx={{ p: { xs: 1.2, sm: 1.5 } }}>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, mb: 0.3, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                          >
                            {dish.name}
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 700, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                            {dish.price}
                          </Typography>
                        </Box>
                      </Box>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>

              <Box sx={{ textAlign: 'center', mt: { xs: 4, sm: 5 } }}>
                <Button
                  variant="contained" color="primary" size="large"
                  onClick={() => navigate('/menu?table=T01')}
                  sx={{ px: { xs: 4, sm: 6 }, width: { xs: '100%', sm: 'auto' } }}
                >
                  View Full Menu →
                </Button>
              </Box>
            </Container>

            {/* ── FOOTER ── */}
            <Box
              sx={{
                bgcolor: 'background.paper',
                borderTop: '1px solid',
                borderColor: 'divider',
                py: { xs: 3, sm: 4 },
              }}
            >
              <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75 }}>
                      <Box
                        sx={{
                          width: 28, height: 28, borderRadius: '4px',
                          background: 'linear-gradient(135deg, #FF6B35, #E85520)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <RestaurantMenuIcon sx={{ fontSize: 15, color: '#fff' }} />
                      </Box>
                      <Typography variant="body1" sx={{ fontWeight: 800 }}>IKORO Resort</Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      © 2024 IKORO Resort Restaurant Management System
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Scan QR at your table to order • Live order tracking
                    </Typography>
                  </Grid>
                </Grid>
              </Container>
            </Box>

          </Box>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
