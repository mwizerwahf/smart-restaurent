import React from 'react'
import { Chip } from '@mui/material'
import PendingIcon from '@mui/icons-material/HourglassEmpty'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import LocalDiningIcon from '@mui/icons-material/LocalDining'
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining'
import CancelIcon from '@mui/icons-material/Cancel'
import RestaurantIcon from '@mui/icons-material/Restaurant'

const STATUS_CONFIG: Record<string, { label: string; color: any; icon: React.ReactElement }> = {
  pending: { label: 'Pending', color: 'warning', icon: <PendingIcon /> },
  confirmed: { label: 'Confirmed', color: 'info', icon: <CheckCircleIcon /> },
  preparing: { label: 'Preparing', color: 'secondary', icon: <RestaurantIcon /> },
  ready: { label: 'Ready', color: 'success', icon: <LocalDiningIcon /> },
  delivered: { label: 'Delivered', color: 'default', icon: <DeliveryDiningIcon /> },
  cancelled: { label: 'Cancelled', color: 'error', icon: <CancelIcon /> },
}

export const OrderStatusChip: React.FC<{ status: string }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || { label: status, color: 'default', icon: <PendingIcon /> }
  return <Chip label={cfg.label} color={cfg.color} icon={cfg.icon} size="small" />
}
