import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  notes?: string
}

interface CartState {
  tableId: number | null       // integer DB primary key — sent to backend
  tableNumber: string | null   // display string e.g. "T01"
  items: CartItem[]
  setTable: (id: number, number: string) => void
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (id: number) => void
  updateQty: (id: number, qty: number) => void
  clear: () => void
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      tableId: null,
      tableNumber: null,
      items: [],
      setTable: (tableId, tableNumber) => set({ tableId, tableNumber }),
      addItem: (item) =>
        set((s) => {
          const existing = s.items.find((i) => i.id === item.id)
          if (existing) {
            return { items: s.items.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i) }
          }
          return { items: [...s.items, { ...item, quantity: 1 }] }
        }),
      removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      updateQty: (id, qty) =>
        set((s) => ({
          items: qty <= 0
            ? s.items.filter((i) => i.id !== id)
            : s.items.map((i) => i.id === id ? { ...i, quantity: qty } : i),
        })),
      clear: () => set({ items: [], tableId: null, tableNumber: null }),
      total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: 'ikoro-cart', partialize: (s) => ({ tableId: s.tableId, tableNumber: s.tableNumber, items: s.items }) }
  )
)
