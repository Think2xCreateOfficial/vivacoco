import { PRIMARY_PRODUCT, PRODUCT_BY_SKU } from "../../site/content/catalog";

export const CART_STORAGE_KEY = "vivacoco_cart_v1";
export const CART_EVENT_NAME = "vivacoco:cart-changed";

export interface CartItem {
  readonly sku: string;
  readonly variant: string;
  readonly quantity: number;
}

export interface PersistedCart {
  readonly version: 1;
  readonly items: readonly CartItem[];
}

let memoryCart: PersistedCart = { version: 1, items: [] };
let lastRemovedItem: CartItem | null = null;

function sanitizeItems(rawItems: unknown): CartItem[] {
  if (!Array.isArray(rawItems)) return [];
  const merged = new Map<string, CartItem>();

  for (const entry of rawItems) {
    if (!entry || typeof entry !== "object") continue;
    const candidate = entry as Record<string, unknown>;
    const sku = typeof candidate.sku === "string" ? candidate.sku : "";
    const product = PRODUCT_BY_SKU.get(sku);
    if (!product || !product.active) continue;

    const variant =
      typeof candidate.variant === "string" && candidate.variant.trim()
        ? candidate.variant.trim()
        : product.variant;

    const rawQty = candidate.quantity;
    if (typeof rawQty !== "number" || !Number.isInteger(rawQty)) continue;
    const qty = Math.max(product.minQty, Math.min(product.maxQty, rawQty));
    const key = `${sku}::${variant}`;
    const prev = merged.get(key);
    const nextQty = prev
      ? Math.min(product.maxQty, prev.quantity + qty)
      : qty;
    merged.set(key, { sku, variant, quantity: nextQty });
  }

  return Array.from(merged.values());
}

export function parsePersistedCart(rawJson: string | null): PersistedCart {
  if (!rawJson) return { version: 1, items: [] };
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return { version: 1, items: [] };
    }
    return {
      version: 1,
      items: sanitizeItems(parsed.items),
    };
  } catch {
    return { version: 1, items: [] };
  }
}

function readStorage(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const testKey = "__vivacoco_probe__";
    localStorage.setItem(testKey, "1");
    localStorage.removeItem(testKey);
    return localStorage;
  } catch {
    return null;
  }
}

export function loadCart(): PersistedCart {
  const storage = readStorage();
  if (!storage) return memoryCart;
  const parsed = parsePersistedCart(storage.getItem(CART_STORAGE_KEY));
  memoryCart = parsed;
  // Reconcile corrupted or invalid entries cleanly
  try {
    const serialized = JSON.stringify(parsed);
    if (storage.getItem(CART_STORAGE_KEY) !== serialized && parsed.items.length > 0) {
      storage.setItem(CART_STORAGE_KEY, serialized);
    } else if (storage.getItem(CART_STORAGE_KEY) && parsed.items.length === 0) {
      storage.removeItem(CART_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors.
  }
  return parsed;
}

export function saveCart(cart: PersistedCart): PersistedCart {
  const clean: PersistedCart = {
    version: 1,
    items: sanitizeItems(cart.items),
  };
  memoryCart = clean;
  const storage = readStorage();
  if (storage) {
    try {
      if (clean.items.length === 0) {
        storage.removeItem(CART_STORAGE_KEY);
      } else {
        storage.setItem(CART_STORAGE_KEY, JSON.stringify(clean));
      }
    } catch {
      // Fallback remains in memoryCart.
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CART_EVENT_NAME, { detail: clean }));
  }
  return clean;
}

export function addToCart(
  sku: string,
  variant: string,
  quantity: number,
): PersistedCart {
  const product = PRODUCT_BY_SKU.get(sku);
  if (!product || !Number.isInteger(quantity) || quantity < product.minQty) {
    return loadCart();
  }
  const current = loadCart();
  const existingIdx = current.items.findIndex(
    (item) => item.sku === sku && item.variant === variant,
  );
  const nextItems = [...current.items];
  if (existingIdx >= 0) {
    const prev = nextItems[existingIdx];
    nextItems[existingIdx] = {
      ...prev,
      quantity: Math.min(product.maxQty, prev.quantity + quantity),
    };
  } else {
    nextItems.push({
      sku,
      variant,
      quantity: Math.min(product.maxQty, quantity),
    });
  }
  return saveCart({ version: 1, items: nextItems });
}

export function updateCartQuantity(
  sku: string,
  variant: string,
  quantity: number,
): PersistedCart {
  const product = PRODUCT_BY_SKU.get(sku);
  if (!product || !Number.isInteger(quantity) || quantity < product.minQty) {
    return loadCart();
  }
  const current = loadCart();
  const nextItems = current.items.map((item) =>
    item.sku === sku && item.variant === variant
      ? { ...item, quantity: Math.min(product.maxQty, quantity) }
      : item,
  );
  return saveCart({ version: 1, items: nextItems });
}

export function removeCartItem(sku: string, variant: string): {
  cart: PersistedCart;
  removed: CartItem | null;
} {
  const current = loadCart();
  const target =
    current.items.find((i) => i.sku === sku && i.variant === variant) ?? null;
  lastRemovedItem = target;
  const next = saveCart({
    version: 1,
    items: current.items.filter(
      (i) => !(i.sku === sku && i.variant === variant),
    ),
  });
  return { cart: next, removed: target };
}

export function undoLastRemoval(): PersistedCart | null {
  if (!lastRemovedItem) return null;
  const item = lastRemovedItem;
  lastRemovedItem = null;
  return addToCart(item.sku, item.variant, item.quantity);
}

export function getCartUnitCount(cart: PersistedCart = loadCart()): number {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

export interface BuyNowSelection {
  readonly sku: string;
  readonly variant: string;
  readonly quantity: number;
}

export function parseBuyNowFromSearch(search: string): BuyNowSelection | null {
  const params = new URLSearchParams(search);
  if (params.get("mode") !== "buy-now") return null;
  const rawSku = params.get("sku") || PRIMARY_PRODUCT.sku;
  const product = PRODUCT_BY_SKU.get(rawSku);
  if (!product || !product.active) return null;

  const rawQty = params.get("qty") ?? "1";
  if (!/^\d+$/.test(rawQty)) return null;
  const qty = Number(rawQty);
  if (!Number.isSafeInteger(qty) || qty < product.minQty || qty > product.maxQty) {
    return null;
  }
  return {
    sku: product.sku,
    variant: product.variant,
    quantity: qty,
  };
}
