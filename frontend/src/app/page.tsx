'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import ProductRow from '../components/ProductRow';
import Cart from '../components/Cart';
import { api, money, type Order, type Product } from '../services/api';
import { clear, setQuantity, type State } from '../store/cart';
const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<{text: string; error: boolean} | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const cart = useSelector((s: State) => s.cart);
  const dispatch = useDispatch();
  const refresh = useCallback(async () => {
    try { setProducts(await api<Product[]>('products')); setStatus('ready'); }
    catch { setStatus('error'); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  async function submit() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      const order = await api<Order>('orders', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({items: cart}) });
      dispatch(clear());
      setNotice({text: 'Compra #' + order.id + ' confirmada. Total: ' + money(order.totalCents) + '.', error: false});
    } catch (e) {
      setNotice({text: e instanceof Error ? e.message : 'Falha ao finalizar a compra.', error: true});
    } finally {
      await refresh(); pending.current = false; setBusy(false);
    }
  }
  const visible = products.filter(p => normalize(p.name).includes(normalize(query.trim())));
  return <><div className="intro"><h1>Catálogo</h1><a className="jump" href="#cart-title">Ver cesta ↓</a></div>
    {notice && <Alert severity={notice.error ? 'error' : 'success'} onClose={() => setNotice(null)}>{notice.text}</Alert>}
    <div className="market"><section aria-label="Catálogo de produtos">
    <TextField fullWidth label="Buscar produto" type="search" value={query} onChange={e => setQuery(e.target.value)} size="small"/>
    <div className="section-head"><h2>Prateleira</h2><small>{visible.length} produtos</small></div>
    {status === 'loading' && <p role="status">Carregando produtos…</p>}
    {status === 'error' && <Alert severity="error" action={<Button onClick={refresh}>Tentar novamente</Button>}>Falha ao carregar o catálogo.</Alert>}
    {status === 'ready' && !visible.length && <p>Nenhum produto encontrado.</p>}
    {visible.map(p => {
      const reserved = cart.find(i => i.productId === p.id)?.quantity ?? 0;
      return <ProductRow key={p.id} p={p} reserved={reserved} busy={busy || status !== 'ready'} add={amount => {
        dispatch(setQuantity({productId: p.id, stock: p.stock, quantity: amount + reserved}));
        setNotice({text: p.name.split(' · ')[0] + ' adicionado à cesta.', error: false});
      }}/>;
    })}</section><Cart products={products} busy={busy} ready={status === 'ready'} submit={submit}/></div></>;
}
