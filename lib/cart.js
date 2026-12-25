export const CART_KEY = "astro_cart_items"
export const COUPON_KEY = "astro_applied_coupon"

export function readList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]")
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/** Save the cart and tell the header count and other open pages. */
export function writeCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event("astro_cart_updated"))
}

/** Add a product, or raise its quantity when it is already in the cart. Throws if storage is blocked. */
export function addToCart(product, qty = 1) {
  const items = readList(CART_KEY)
  const existing = items.find((item) => item.productId === product.id || item.id === product.id)
  if (existing) {
    existing.qty = (existing.qty || 1) + qty
  } else {
    items.push({
      id: `cart-${product.id}`,
      productId: product.id,
      name: product.name,
      subtitle: product.subtitle || "",
      badge: product.badge || "",
      image: product.image,
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      qty,
      category: product.category || "all",
    })
  }
  writeCart(items)
}

export function readCoupon() {
  try {
    const coupon = JSON.parse(localStorage.getItem(COUPON_KEY) || "null")
    return coupon?.code ? coupon : null
  } catch {
    return null
  }
}

export function writeCoupon(coupon) {
  try {
    if (coupon) localStorage.setItem(COUPON_KEY, JSON.stringify(coupon))
    else localStorage.removeItem(COUPON_KEY)
  } catch {
    // Storage is blocked: the coupon lasts for this page only
  }
}
