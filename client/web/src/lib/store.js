import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./features/slice";
import productsReducer from "./features/productsSlice";
import ordersReducer from "./features/ordersSlice";
import pinboardReducer from "./features/pinboardSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      cart: cartReducer,
      pinboard: pinboardReducer,
      products: productsReducer,
      // auth: authReducer,
      orders: ordersReducer,
    },
  });
};
