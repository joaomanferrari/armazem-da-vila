'use client';
import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material';
import { makeStore, restore, savedCart } from '../store/cart';
const theme = createTheme({
  palette: { primary: { main: '#22563f' }, background: { default: '#f6f5ef', paper: '#fffef9' }, text: { primary: '#1d3228' } },
  shape: { borderRadius: 5 },
  typography: { fontFamily: 'Arial, Helvetica, sans-serif', button: { textTransform: 'none', fontWeight: 650 } },
  components: { MuiButton: { defaultProps: { disableElevation: true } } }
});
export default function Providers({ children }: {children: React.ReactNode}) {
  const [store] = useState(makeStore);
  useEffect(() => {
    const key = 'mercado-cart-v1';
    try { store.dispatch(restore(savedCart(localStorage.getItem(key)))); } catch { /* Armazenamento indisponível. */ }
    return store.subscribe(() => {
      try { localStorage.setItem(key, JSON.stringify(store.getState().cart)); } catch { /* A sessão continua em memória. */ }
    });
  }, [store]);
  return <AppRouterCacheProvider><ThemeProvider theme={theme}><CssBaseline/><Provider store={store}>{children}</Provider></ThemeProvider></AppRouterCacheProvider>;
}
