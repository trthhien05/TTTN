import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Product } from '@/lib/api'

interface WishlistState {
  wishlistItems: Product[]
  addItem: (product: Product) => void
  removeItem: (productId: number) => void
  toggleItem: (product: Product) => void
  isInWishlist: (productId: number) => boolean
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlistItems: [],
      addItem: (product) => {
        const items = get().wishlistItems
        if (!items.some(i => i.id === product.id)) {
          set({ wishlistItems: [...items, product] })
        }
      },
      removeItem: (productId) => {
        set({ wishlistItems: get().wishlistItems.filter(i => i.id !== productId) })
      },
      toggleItem: (product) => {
        const items = get().wishlistItems
        if (items.some(i => i.id === product.id)) {
          get().removeItem(product.id)
        } else {
          get().addItem(product)
        }
      },
      isInWishlist: (productId) => {
        return get().wishlistItems.some(i => i.id === productId)
      }
    }),
    {
      name: 'kyubee-wishlist-storage',
    }
  )
)
