"use client";

import { useDispatch, useSelector } from "react-redux";
import {
  setCartItems,
  patchCartItem as patchCartItemAction,
  addToCart as addToCartAction,
  removeFromCart as removeFromCartAction,
  increaseQuantity as increaseQuantityAction,
  decreaseQuantity as decreaseQuantityAction,
  clearCart as clearCartAction,
  openCart as openCartAction,
  closeCart as closeCartAction,
  toggleCart as toggleCartAction,
} from "@/lib/features/slice";
import { usePersistedSync } from "@/hooks/use-persisted-sync";

const selectItems = (state) => state.cart.items;
const selectHydrated = (state) => state.cart.hydrated;

// Mount ONCE (in <CartSidebar />): keeps the cart in step with localStorage
// and with other open tabs. See hooks/use-persisted-sync.js.
export function useCartSync() {
  usePersistedSync({
    storageKey: "natraj:cart:v1",
    legacyKey: "cart", // the old un-versioned key: migrated once, then removed
    selectItems,
    selectHydrated,
    setItems: setCartItems,
  });
}

// Read/write access to the cart for any component. No storage work in here.
export function useCart() {
  const dispatch = useDispatch();
  const items = useSelector(selectItems);
  const isCartOpen = useSelector((state) => state.cart.isCartOpen);

  const addToCart = (product, quantity = 1) => {
    dispatch(addToCartAction({ product, quantity }));
    dispatch(openCartAction());
  };

  const removeFromCart = (id) => dispatch(removeFromCartAction(id));
  const increaseQuantity = (id) => dispatch(increaseQuantityAction(id));
  const decreaseQuantity = (id) => dispatch(decreaseQuantityAction(id));
  const clearCart = () => dispatch(clearCartAction());
  const openCart = () => dispatch(openCartAction());
  const closeCart = () => dispatch(closeCartAction());
  const toggleCart = () => dispatch(toggleCartAction());
  const patchCartItem = (id, changes) =>
    dispatch(patchCartItemAction({ id, changes }));

  const cartCount = items.reduce((sum, i) => sum + (i.quantity || 0), 0);

  // Backend has no product pricing yet, so this stays 0 unless an item
  // happens to carry a `price` field.
  const subtotal = items.reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (i.quantity || 0),
    0,
  );

  return {
    cartItems: items,
    isCartOpen,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    openCart,
    closeCart,
    toggleCart,
    patchCartItem,
    cartCount,
    subtotal,
  };
}
