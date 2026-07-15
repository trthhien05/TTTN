const BASE_URL = 'http://localhost:8900/api';

export interface ProductImage {
  id: number;
  url: string;
  imageType: 'MAIN' | 'HOVER' | 'GALLERY';
  variantId?: number;
  displayOrder: number;
}

export interface Product {
  id: number;
  productName: string;
  sku: string;
  price: number;
  costPrice: number;
  discription: string;
  categoryId: number;
  brandId: number;
  stockLevel: number;
  imageUrl: string;
  hoverImageUrl?: string;
  galleryImages?: string; // JSON array of extra image URLs
  videoUrl?: string;
  status: string;
  availability: number;
}

export interface ProductOption {
  id: number;
  productId: number;
  name: string;
  position: number;
  optionValues: string; // JSON string array
}

export interface ProductVariant {
  id: number;
  sku: string;
  price: number | null;
  stockLevel: number;
  attributes: string; // JSON string object
  displayName: string;
  imageUrl: string;
  isDefault: boolean;
  images?: ProductImage[];
}

export interface ProductSpecification {
  id: number;
  specKey: string;
  specValue: string;
  position: number;
}

export interface ProductDetailResponse {
  id: number;
  productName: string;
  sku: string;
  basePrice: number;
  description: string;
  status: string;
  stockLevel: number;
  mainImageUrl: string;
  hoverImageUrl: string;
  galleryImages: string[];
  videoUrl: string | null;
  images: ProductImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  categoryId: number;
  brandId: number;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  parentId?: number | null;
  iconUrl?: string;
  bannerUrl?: string;
  sortIndex: number;
  status: string;
  seoTitle?: string;
  seoDescription?: string;
}

export async function getProductsByCategoryId(categoryId: number, limit = 10): Promise<Product[]> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/products?categoryId=${categoryId}&size=${limit}`, {
      cache: 'no-store',
      credentials: 'include',
    });
    
    // Nếu Backend trả về 404, nghĩa là danh mục này chưa có sản phẩm nào
    if (res.status === 404) return [];
    
    if (!res.ok) throw new Error('Failed to fetch products by category');
    
    const data = await res.json();
    return Array.isArray(data) ? data : (data.content ?? []);
  } catch (error) {
    console.error(error);
    return [];
  }
}

export interface Brand {
  id: number;
  name: string;
  description: string;
}

export interface User {
  id: number;
  username: string;
  role: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  avatarUrl?: string;
}

export interface Banner {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  type?: string;
  active: boolean;
  displayOrder: number;
}

export async function getBanners(): Promise<Banner[]> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/api/banners?activeOnly=true`, {
      cache: 'no-store',
      credentials: 'include',
    }).catch(() => fetch(`${BASE_URL}/banners?activeOnly=true`, { cache: 'no-store' }));
    
    if (!res.ok) throw new Error('Failed to fetch banners');
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getSystemSettings(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/system-settings`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch system settings');
    return res.json();
  } catch (error) {
    console.error(error);
    return {};
  }
}

export async function getProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/products`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getNewReleases(limit = 8): Promise<Product[]> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/products?sort=id,desc&size=${limit}`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch new releases');
    const data = await res.json();
    // Handle both paginated (Spring Page) and plain array responses
    const products: Product[] = Array.isArray(data) ? data : (data.content ?? []);
    return products.slice(0, limit);
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${BASE_URL}/category/v1/categories`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getBrands(): Promise<Brand[]> {
  try {
    const res = await fetch(`${BASE_URL}/brand/v1/brands`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch brands');
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function login(credentials: any): Promise<any> {
  const res = await fetch(`${BASE_URL}/accounts/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
    credentials: 'include',
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Login failed');
  }
  return res.json();
}

export async function logout(): Promise<void> {
  await fetch(`${BASE_URL}/accounts/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
}

export async function register(data: any): Promise<any> {
  const res = await fetch(`${BASE_URL}/accounts/registration`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userName: data.username,
      userPassword: data.password,
      userDetails: {
        email: data.email
      }
    }),
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Registration failed');
  }
  return res.json();
}

export async function getMe(): Promise<any> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/auth/me`, {
      credentials: 'include',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function getRecommendations(productName: string): Promise<any[]> {
  try {
    const res = await fetch(`${BASE_URL}/recommendations?name=${encodeURIComponent(productName)}`, {
      credentials: 'include',
    });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function saveRecommendation(userId: number, productId: number, rating: number): Promise<any> {
  const res = await fetch(`${BASE_URL}/recommendations/${userId}/recommendations/${productId}?rating=${rating}`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Failed to save recommendation');
  }
  return res.json();
}

export async function getProductById(id: string | number): Promise<Product | null> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/products/${id}`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getProductDetail(id: string | number): Promise<ProductDetailResponse | null> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/products/${id}/details`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function searchProductsByName(name: string): Promise<Product[]> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/products?name=${encodeURIComponent(name)}`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

// ─────────────────────────────────────────────────────────
//  CART API
// ─────────────────────────────────────────────────────────

function getCartId(): string {
  if (typeof window === 'undefined') return 'ssr';
  let id = localStorage.getItem('kyubee_cart_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('kyubee_cart_id', id);
  }
  return id;
}

function cartHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'X-Cart-Id': getCartId(),
  };
}

export async function getCart(): Promise<any> {
  try {
    const res = await fetch(`${BASE_URL}/cart`, {
      credentials: 'include',
      headers: cartHeaders(),
    });
    if (!res.ok) return { items: [], cartId: '' };
    return res.json();
  } catch {
    return { items: [], cartId: '' };
  }
}

export async function addToCart(productId: number, quantity: number = 1): Promise<any> {
  const res = await fetch(
    `${BASE_URL}/cart/add?productId=${productId}&quantity=${quantity}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: cartHeaders(),
    }
  );
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to add to cart');
  }
  return res.json();
}

export async function updateCartItem(productId: number, quantity: number, variantId?: number): Promise<any> {
  const variantParam = variantId ? `&variantId=${variantId}` : ''
  const res = await fetch(
    `${BASE_URL}/cart/update?productId=${productId}&quantity=${quantity}${variantParam}`,
    {
      method: 'PUT',
      credentials: 'include',
      headers: cartHeaders(),
    }
  );
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    const err: any = new Error(errorData.error || 'Failed to update cart')
    err.errorCode = errorData.errorCode
    throw err
  }
  return res.json();
}

export async function removeFromCart(productId: number): Promise<any> {
  const res = await fetch(`${BASE_URL}/cart/item/${productId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: cartHeaders(),
  });
  if (!res.ok) throw new Error('Failed to remove from cart');
  return res.json();
}

export async function clearCart(): Promise<any> {
  const res = await fetch(`${BASE_URL}/cart/clear`, {
    method: 'DELETE',
    credentials: 'include',
    headers: cartHeaders(),
  });
  if (!res.ok) throw new Error('Failed to clear cart');
  return res.json();
}

export async function getCartCount(): Promise<number> {
  try {
    const res = await fetch(`${BASE_URL}/cart/count`, {
      credentials: 'include',
      headers: cartHeaders(),
    });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.count ?? 0;
  } catch {
    return 0;
  }
}

export async function addToCartWithVariant(
  productId: number, quantity: number, variantId?: number, attributes?: string
): Promise<any> {
  const res = await fetch(`${BASE_URL}/cart/add-with-variant`, {
    method: 'POST',
    credentials: 'include',
    headers: { ...cartHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity, variantId, attributes }),
  })
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    const err: any = new Error(errorData.error || 'Failed to add to cart')
    err.errorCode = errorData.errorCode
    throw err
  }
  return res.json()
}

export async function toggleCartItem(productId: number): Promise<any> {
  const res = await fetch(`${BASE_URL}/cart/items/${productId}/toggle`, {
    method: 'PUT',
    credentials: 'include',
    headers: cartHeaders(),
  })
  if (!res.ok) throw new Error('Failed to toggle item')
  return res.json()
}

// ─────────────────────────────────────────────────────────
//  VOUCHER API
// ─────────────────────────────────────────────────────────

export async function applyVoucher(code: string, subtotal: number): Promise<{
  valid: boolean;
  discount: number;
  message: string;
}> {
  const res = await fetch(`${BASE_URL}/vouchers/apply`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, subtotal }),
  });
  return res.json();
}

// ─────────────────────────────────────────────────────────
//  SHIPPING & ORDER API
// ─────────────────────────────────────────────────────────

export async function getShippingMethods(): Promise<any[]> {
  try {
    const res = await fetch(`${BASE_URL}/shipping/methods`, {
      credentials: 'include',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function calculateShippingFee(methodId: number, orderTotal: number): Promise<number> {
  try {
    const res = await fetch(`${BASE_URL}/shipping/calculate`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ methodId, orderTotal }),
    });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.fee ?? 0;
  } catch {
    return 0;
  }
}

export async function createOrder(payload: {
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  carrier: string;
  shippingFee: number;
  userId?: number;
}): Promise<{ orderId?: number; message?: string; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/order/create`, {
      method: 'POST',
      credentials: 'include',
      headers: cartHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  } catch (error: any) {
    return { error: error.message || 'Lỗi khi đặt hàng' };
  }
}

export async function getProductsByCategory(categoryId: number, excludeId?: number): Promise<Product[]> {
  try {
    const res = await fetch(`${BASE_URL}/catalog/products?categoryId=${categoryId}`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) return [];
    const products: Product[] = await res.json();
    const filtered = excludeId ? products.filter(p => p.id !== excludeId) : products;
    return filtered.slice(0, 6);
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getUserOrders(userId: number, page = 0, size = 10): Promise<any> {
  try {
    const res = await fetch(`${BASE_URL}/order/user/${userId}?page=${page}&size=${size}`, {
      credentials: 'include',
    });
    if (!res.ok) return { content: [], totalPages: 0, totalElements: 0 };
    return res.json();
  } catch (error) {
    console.error("Failed to fetch user orders", error);
    return { content: [], totalPages: 0, totalElements: 0 };
  }
}

export async function getOrderById(id: number | string): Promise<any> {
  try {
    const res = await fetch(`${BASE_URL}/order/${id}`, {
      credentials: 'include',
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Failed to fetch order", error);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
//  PAYMENT API
// ─────────────────────────────────────────────────────────────

export async function createMomoPayment(payload: {
  orderId: string;
  amount: number;
  orderInfo: string;
  customerEmail?: string;
}): Promise<{ payUrl?: string; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/payments/momo/create`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    // MoMo sandbox trả về { payUrl, ... }
    return { payUrl: data.payUrl || data.deeplink || data.qrCodeUrl };
  } catch (error: any) {
    return { error: error.message || 'Lỗi tạo thanh toán MoMo' };
  }
}

export async function createVnPayPayment(payload: {
  orderId: string;
  amount: number;
  orderInfo: string;
  customerEmail?: string;
}): Promise<{ paymentUrl?: string; error?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/payments/vnpay/create`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return { paymentUrl: data.paymentUrl };
  } catch (error: any) {
    return { error: error.message || 'Lỗi tạo thanh toán VNPay' };
  }
}

// ─────────────────────────────────────────────────────────────
//  BLOG API
// ─────────────────────────────────────────────────────────────

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImage?: string;
  author: string;
  tags?: string;
  status: 'DRAFT' | 'PUBLISHED';
  viewCount: number;
  recommendedProductIds?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogComment {
  id: number;
  postId: number;
  authorName: string;
  authorEmail: string;
  content: string;
  status: 'PENDING' | 'APPROVED' | 'SPAM';
  createdAt: string;
}

export async function getPublishedBlogs(query?: string, tag?: string, page = 0, size = 10): Promise<{ content: BlogPost[]; totalPages: number }> {
  try {
    let url = `${BASE_URL}/blogs?page=${page}&size=${size}`;
    if (query) url += `&query=${encodeURIComponent(query)}`;
    if (tag) url += `&tag=${encodeURIComponent(tag)}`;
    
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch blogs');
    return await res.json();
  } catch (error) {
    console.error("Error in getPublishedBlogs:", error);
    return { content: [], totalPages: 0 };
  }
}

export async function getFeaturedBlogs(): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${BASE_URL}/blogs/featured`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch featured blogs');
    return await res.json();
  } catch (error) {
    console.error("Error in getFeaturedBlogs:", error);
    return [];
  }
}

export async function getBlogDetail(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${BASE_URL}/blogs/${slug}`, { cache: 'no-store' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to fetch blog detail');
    return await res.json();
  } catch (error) {
    console.error("Error in getBlogDetail:", error);
    return null;
  }
}

export async function getBlogComments(postId: number): Promise<BlogComment[]> {
  try {
    const res = await fetch(`${BASE_URL}/blogs/${postId}/comments`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch comments');
    return await res.json();
  } catch (error) {
    console.error("Error in getBlogComments:", error);
    return [];
  }
}

export async function addBlogComment(postId: number, payload: { authorName: string; authorEmail: string; content: string }): Promise<BlogComment | null> {
  try {
    const res = await fetch(`${BASE_URL}/blogs/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to post comment');
    return await res.json();
  } catch (error) {
    console.error("Error in addBlogComment:", error);
    return null;
  }
}

export interface Address {
  id?: number;
  fullName: string;
  phoneNumber: string;
  addressLine: string;
  city: string;
  district: string;
  ward: string;
  isDefault: boolean;
}

export async function updateProfile(userId: number, payload: { firstName: string; lastName: string; email?: string; phoneNumber?: string }): Promise<any> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/admin/users/${userId}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update profile');
    return await res.json();
  } catch (error) {
    console.error("Error in updateProfile:", error);
    throw error;
  }
}

export async function changePassword(userId: number, payload: { password: string }): Promise<any> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/admin/users/${userId}/password`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to change password');
    return await res.json();
  } catch (error) {
    console.error("Error in changePassword:", error);
    throw error;
  }
}

export async function getAddresses(userId: number): Promise<Address[]> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/v1/users/${userId}/addresses`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch addresses');
    return await res.json();
  } catch (error) {
    console.error("Error in getAddresses:", error);
    return [];
  }
}

export async function addAddress(userId: number, address: Omit<Address, 'id'>): Promise<Address | null> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/v1/users/${userId}/addresses`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(address),
    });
    if (!res.ok) throw new Error('Failed to add address');
    return await res.json();
  } catch (error) {
    console.error("Error in addAddress:", error);
    return null;
  }
}

export async function updateAddress(userId: number, addressId: number, address: Omit<Address, 'id'>): Promise<Address | null> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/v1/users/${userId}/addresses/${addressId}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(address),
    });
    if (!res.ok) throw new Error('Failed to update address');
    return await res.json();
  } catch (error) {
    console.error("Error in updateAddress:", error);
    return null;
  }
}

export async function deleteAddress(userId: number, addressId: number): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/v1/users/${userId}/addresses/${addressId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return res.ok;
  } catch (error) {
    console.error("Error in deleteAddress:", error);
    return false;
  }
}

export async function setDefaultAddress(userId: number, addressId: number): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/v1/users/${userId}/addresses/${addressId}/default`, {
      method: 'PATCH',
      credentials: 'include',
    });
    return res.ok;
  } catch (error) {
    console.error("Error in setDefaultAddress:", error);
    return false;
  }
}
