import React, { useState } from 'react'
import { Box, Typography, Button, Chip } from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart'
import CheckIcon from '@mui/icons-material/Check'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import { useCartStore } from '../store/cartStore'
import { formatRWF } from '../utils/currency'

const FALLBACK_IMAGES: Record<string, string> = {
  suya: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80',
  skewer: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80',
  puff: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80',
  soup: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&q=80',
  jollof: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&q=80',
  rice: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&q=80',
  egusi: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&q=80',
  fufu: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&q=80',
  tilapia: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80',
  fish: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80',
  steak: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=80',
  prawn: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&q=80',
  lobster: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&q=80',
  seafood: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&q=80',
  parfait: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80',
  sorbet: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80',
  chin: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80',
  zobo: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80',
  coconut: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80',
  chapman: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80',
  drink: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80',
  salad: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&q=80',
  pasta: 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=400&q=80',
  chicken: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c3?w=400&q=80',
  default: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80',
}

function getImageUrl(item: { image_url?: string; name: string }): string {
  if (item.image_url) return item.image_url
  const name = item.name.toLowerCase()
  for (const key of Object.keys(FALLBACK_IMAGES)) {
    if (name.includes(key)) return FALLBACK_IMAGES[key]
  }
  return FALLBACK_IMAGES.default
}

interface Props {
  item: {
    id: number
    name: string
    description?: string
    price: number
    image_url?: string
    prep_time_minutes: number
    tags: string[]
  }
}

export const MenuCard: React.FC<Props> = ({ item }) => {
  const addItem = useCartStore((s) => s.addItem)
  const cartItems = useCartStore((s) => s.items)
  const [added, setAdded] = useState(false)
  const [ripple, setRipple] = useState(false)

  const inCart = cartItems.find((i) => i.id === item.id)
  const imgSrc = getImageUrl(item)

  const handleAdd = () => {
    addItem({ id: item.id, name: item.name, price: Number(item.price) })
    setAdded(true)
    setRipple(true)
    setTimeout(() => setAdded(false), 1800)
    setTimeout(() => setRipple(false), 550)
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      style={{ height: '100%' }}
    >
      <Box
        sx={{
          borderRadius: '6px',
          overflow: 'hidden',
          border: '1px solid',
          borderColor: inCart ? 'primary.main' : 'rgba(255,107,53,0.1)',
          background: '#242424',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          transition: 'border-color 0.25s, box-shadow 0.25s',
          boxShadow: inCart ? '0 0 16px rgba(255,107,53,0.18)' : 'none',
        }}
      >
        {/* Image */}
        <Box sx={{ position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
          <Box
            component="img"
            src={imgSrc}
            alt={item.name}
            sx={{
              width: '100%',
              height: { xs: 140, sm: 160, md: 175 },
              objectFit: 'cover',
              display: 'block',
              transition: 'transform 0.35s',
              '&:hover': { transform: 'scale(1.04)' },
            }}
            onError={(e: any) => { e.target.src = FALLBACK_IMAGES.default }}
          />
          {/* Bottom gradient */}
          <Box
            sx={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%',
              background: 'linear-gradient(to top, rgba(36,36,36,0.92), transparent)',
              pointerEvents: 'none',
            }}
          />
          {/* Price badge */}
          <Box
            sx={{
              position: 'absolute', top: 8, right: 8,
              background: 'linear-gradient(135deg, #FF6B35, #E85520)',
              borderRadius: '4px',
              px: 1, py: 0.3,
              boxShadow: '0 2px 8px rgba(255,107,53,0.45)',
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', color: '#fff', lineHeight: 1.4 }}>
              {formatRWF(item.price)}
            </Typography>
          </Box>
          {/* In-cart indicator */}
          <AnimatePresence>
            {inCart && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                style={{ position: 'absolute', top: 8, left: 8 }}
              >
                <Box
                  sx={{
                    background: 'rgba(26,26,26,0.88)',
                    backdropFilter: 'blur(6px)',
                    borderRadius: '4px',
                    px: 1, py: 0.3,
                    border: '1px solid rgba(255,107,53,0.35)',
                    display: 'flex', alignItems: 'center', gap: 0.5,
                  }}
                >
                  <Box sx={{ width: 5, height: 5, borderRadius: '50%', background: '#FF6B35', flexShrink: 0 }} />
                  <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#FF6B35' }}>
                    {inCart.quantity} in cart
                  </Typography>
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        {/* Content */}
        <Box sx={{ p: { xs: 1.5, sm: 2 }, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              mb: 0.5,
              fontSize: { xs: '0.88rem', sm: '0.95rem' },
              lineHeight: 1.3,
              // clamp to 2 lines
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {item.name}
          </Typography>

          {item.description && (
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                mb: 1.5,
                flexGrow: 1,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                fontSize: { xs: '0.75rem', sm: '0.8rem' },
                lineHeight: 1.5,
              }}
            >
              {item.description}
            </Typography>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5, flexWrap: 'wrap' }}>
            <AccessTimeIcon sx={{ fontSize: 12, color: 'text.secondary' }} />
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
              ~{item.prep_time_minutes} min
            </Typography>
            {item.tags?.slice(0, 1).map((tag) => (
              <Chip
                key={tag} label={tag} size="small" color="primary"
                sx={{ fontSize: '0.62rem', height: 18, ml: 0.5 }}
              />
            ))}
          </Box>

          {/* Add button */}
          <Box sx={{ position: 'relative', mt: 'auto' }}>
            <AnimatePresence>
              {ripple && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0.5 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  style={{
                    position: 'absolute', inset: 0,
                    borderRadius: '6px',
                    background: 'rgba(255,107,53,0.35)',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </AnimatePresence>
            <motion.div animate={added ? { scale: [1, 1.1, 0.96, 1] } : {}} transition={{ duration: 0.35 }}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="small"
                onClick={handleAdd}
                startIcon={
                  <AnimatePresence mode="wait">
                    {added ? (
                      <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                        <CheckIcon sx={{ fontSize: '1rem !important' }} />
                      </motion.div>
                    ) : (
                      <motion.div key="cart" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                        <AddShoppingCartIcon sx={{ fontSize: '1rem !important' }} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                }
                sx={{
                  py: { xs: 0.9, sm: 1 },
                  fontSize: { xs: '0.8rem', sm: '0.85rem' },
                  background: added ? 'linear-gradient(135deg, #4CAF50, #388E3C)' : undefined,
                  transition: 'background 0.25s',
                }}
              >
                {added ? 'Added!' : 'Add to Cart'}
              </Button>
            </motion.div>
          </Box>
        </Box>
      </Box>
    </motion.div>
  )
}
