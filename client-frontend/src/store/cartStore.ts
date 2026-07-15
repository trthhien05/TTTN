import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addToCart, updateCartItem, removeFromCart, clearCart, getCart, toggleCartItem } from '@/lib/api'

export interface CartItem {
  product: {
    id: number
    productName: string
    price: number
    imageUrl: string
    sku: string
  }
  quantity: number
  subTotal: number
  variantId?: number
  attributes?: string
  isSelected?: boolean
  note?: string
}

interface CartState {
  items: CartItem[]
  cartId: string
  itemCount: number
  subtotal: number         // total of ALL items
  selectedSubtotal: number // total of SELECTED items only
  discount: number
  voucherCode: string | null
  isDrawerOpen: boolean
  isLoading: boolean
  stockError: string | null  // last stock error message

  // Actions
  fetchCart: () => Promise<void>
  addItem: (payload: { id: number; variantId?: number; quantity?: number; attributes?: string }) => Promise<void>
  updateItem: (productId: number, qty: number, variantId?: number) => Promise<void>
  removeItem: (productId: number) => Promise<void>
  clearAllItems: () => Promise<void>
  toggleSelection: (productId: number) => Promise<void>
  setDiscount: (amount: number, code: string) => void
  clearStockError: () => void
  openDrawer: () => void
  closeDrawer: () => void
}

const computeSubtotal = (items: CartItem[]) =>
  items.reduce((sum, i) => sum + (i.subTotal ?? i.product.price * i.quantity), 0)

const computeSelectedSubtotal = (items: CartItem[]) =>
  items.reduce((sum, i) => {
    const selected = i.isSelected !== false // default true if undefined
    return selected ? sum + (i.subTotal ?? i.product.price * i.quantity) : sum
  }, 0)

const computeCount = (items: CartItem[]) =>
  items.reduce((sum, i) => sum + i.quantity, 0)

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: '',
      itemCount: 0,
      subtotal: 0,
      selectedSubtotal: 0,
      discount: 0,
      voucherCode: null,
      isDrawerOpen: false,
      isLoading: false,
      stockError: null,

      fetchCart: async () => {
        set({ isLoading: true })
        try {
          const data = await getCart()
          const items: CartItem[] = data.items ?? []
          set({
            items,
            cartId: data.cartId ?? '',
            itemCount: computeCount(items),
            subtotal: computeSubtotal(items),
            selectedSubtotal: computeSelectedSubtotal(items),
          })
        } finally {
          set({ isLoading: false })
        }
      },

      addItem: async (payload) => {
        set({ isLoading: true, stockError: null })
        try {
          const { id, quantity = 1, variantId, attributes } = payload;
          // Use addToCartWithVariant if variant info exists, else standard addToCart
          let data;
          if (variantId || attributes) {
            const { addToCartWithVariant } = await import('@/lib/api');
            data = await addToCartWithVariant(id, quantity, variantId, attributes);
          } else {
            data = await addToCart(id, quantity);
          }
          
          const items: CartItem[] = data.items ?? get().items
          set({
            items,
            itemCount: computeCount(items),
            subtotal: computeSubtotal(items),
            selectedSubtotal: computeSelectedSubtotal(items),
            isDrawerOpen: true,
          })
        } catch (error: any) {
          if (error.errorCode === 'INSUFFICIENT_STOCK') {
            set({ stockError: error.message })
          }
          throw error
        } finally {
          set({ isLoading: false })
        }
      },

      updateItem: async (productId, qty, variantId) => {
        set({ stockError: null })
        try {
          const data = await updateCartItem(productId, qty, variantId)
          const items: CartItem[] = data.items ?? get().items
          set({
            items,
            itemCount: computeCount(items),
            subtotal: computeSubtotal(items),
            selectedSubtotal: computeSelectedSubtotal(items),
          })
        } catch (error: any) {
          if (error.errorCode === 'INSUFFICIENT_STOCK') {
            set({ stockError: error.message })
          }
          throw error
        }
      },

      removeItem: async (productId) => {
        const data = await removeFromCart(productId)
        const items: CartItem[] = data.items ?? get().items
        set({
          items,
          itemCount: computeCount(items),
          subtotal: computeSubtotal(items),
          selectedSubtotal: computeSelectedSubtotal(items),
        })
      },

      clearAllItems: async () => {
        await clearCart()
        set({ items: [], itemCount: 0, subtotal: 0, selectedSubtotal: 0, discount: 0, voucherCode: null })
      },

      toggleSelection: async (productId) => {
        // Optimistic update locally first
        const optimisticItems = get().items.map(item =>
          item.product.id === productId
            ? { ...item, isSelected: !(item.isSelected !== false) }
            : item
        )
        set({
          items: optimisticItems,
          selectedSubtotal: computeSelectedSubtotal(optimisticItems),
        })
        // Then sync with backend
        try {
          const data = await toggleCartItem(productId)
          const items: CartItem[] = data.items ?? optimisticItems
          set({
            items,
            selectedSubtotal: computeSelectedSubtotal(items),
          })
        } catch {
          // Revert on failure
          await get().fetchCart()
        }
      },

      setDiscount: (amount, code) => {
        set({ discount: amount, voucherCode: code })
      },

      clearStockError: () => set({ stockError: null }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
    }),
    {
      name: 'kyubee-cart',
      partialize: (state) => ({
        items: state.items,
        itemCount: state.itemCount,
        subtotal: state.subtotal,
        selectedSubtotal: state.selectedSubtotal,
      }),
    }
  )
)

