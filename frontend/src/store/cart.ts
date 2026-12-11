import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Line } from '../services/api';
const initialState: Line[] = [];
const cart = createSlice({
  name: 'cart', initialState,
  reducers: {
    restore: (_state, action: PayloadAction<Line[]>) => action.payload,
    setQuantity(state, { payload }: PayloadAction<Line & { stock: number }>) {
      const { productId, stock } = payload;
      const quantity = Math.min(stock, payload.quantity);
      if (quantity <= 0) return state.filter(item => item.productId !== productId);
      const existing = state.find(item => item.productId === productId);
      if (existing) existing.quantity = quantity;
      else state.push({ productId, quantity });
    },
    clear: () => []
  }
});
export const { restore, setQuantity, clear } = cart.actions;
export const makeStore = () => configureStore({ reducer: { cart: cart.reducer } });
export type Store = ReturnType<typeof makeStore>;
export type State = ReturnType<Store['getState']>;
export function savedCart(raw: string | null): Line[] {
  const values: unknown = JSON.parse(raw || '[]');
  if (!Array.isArray(values)) return [];
  const entries = new Map<number, Line>();
  for (const line of values) {
    if (line && Number.isSafeInteger(line.productId) && line.productId > 0 &&
        Number.isSafeInteger(line.quantity) && line.quantity > 0) {
      entries.set(line.productId, { productId: line.productId, quantity: line.quantity });
    }
  }
  return [...entries.values()];
}
