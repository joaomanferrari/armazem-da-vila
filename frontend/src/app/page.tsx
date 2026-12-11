'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Alert, Button, Drawer, InputAdornment, Skeleton, Snackbar, TextField, useMediaQuery } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import ProductRow from '../components/ProductRow';
import Cart from '../components/Cart';
import Icon from '../components/Icon';
import { api, money, type Order, type Product } from '../services/api';
import { categories, describeProduct } from '../services/catalog';
import { clear, setQuantity, type State } from '../store/cart';

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const filters = ['Todos', ...categories] as const;

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<typeof filters[number]>('Todos');
  const [notice, setNotice] = useState<{text: string; orderId?: number} | null>(null);
  const [purchaseError, setPurchaseError] = useState('');
  const [busy, setBusy] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const mobile = useMediaQuery('(max-width: 900px)');
  const pending = useRef(false);
  const cart = useSelector((s: State) => s.cart);
  const dispatch = useDispatch();
  const refresh = useCallback(async () => {
    try { setProducts(await api<Product[]>('products')); setStatus('ready'); }
    catch { setStatus('error'); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (!mobile) return;
    const openFromLink = () => { if (location.hash === '#cesta') setDrawer(true); };
    openFromLink();
    const open = () => setDrawer(true);
    window.addEventListener('open-basket', open);
    window.addEventListener('hashchange', openFromLink);
    return () => {
      window.removeEventListener('hashchange', openFromLink);
      window.removeEventListener('open-basket', open);
    };
  }, [mobile]);

  function closeDrawer() {
    setDrawer(false);
    if (location.hash === '#cesta') history.replaceState(history.state, '', location.pathname + location.search);
  }
  async function submit() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setPurchaseError('');
    try {
      const order = await api<Order>('orders', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({items: cart}) });
      dispatch(clear());
      closeDrawer();
      setNotice({text: 'Compra #' + order.id + ' confirmada. Total: ' + money(order.totalCents) + '.', orderId: order.id});
    } catch (error) {
      setPurchaseError(error instanceof Error ? error.message : 'Falha ao finalizar a compra.');
    } finally {
      await refresh();
      pending.current = false;
      setBusy(false);
    }
  }

  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const total = cart.reduce((sum, line) => sum + (products.find(p => p.id === line.productId)?.priceCents ?? 0) * line.quantity, 0);
  const visible = products.filter(p => (filter === 'Todos' || describeProduct(p.name).category === filter) &&
    normalize(p.name).includes(normalize(query.trim())));
  const cartProps = {products, busy, ready: status === 'ready', error: purchaseError, submit};
  return <div className="shell">
    <div className="catalog-intro">
      <div><span className="eyebrow">Mercearia da Vila</span><h1>Catálogo</h1><p>Escolha os produtos e monte sua cesta.</p></div>
      <div className="intro-photo"><Image src="/img/despensa.jpg" alt="" fill unoptimized preload sizes="50vw"/></div>
    </div>
    <div className="market">
      <section aria-labelledby="shelf-title">
        <div className="catalog-tools">
          <TextField fullWidth placeholder="Buscar na mercearia" type="search" value={query}
            onChange={e => setQuery(e.target.value)} size="small"
            slotProps={{htmlInput: {'aria-label': 'Buscar produto'}, input: {
              startAdornment: <InputAdornment position="start"><Icon name="search"/></InputAdornment>
            }}}/>
          <div className="filters" role="group" aria-label="Categorias">
            {filters.map(category => <button key={category} type="button" aria-pressed={filter === category}
              onClick={() => setFilter(category)}>{category}</button>)}
          </div>
        </div>
        <div className="section-head"><h2 id="shelf-title">Prateleira</h2><span aria-live="polite">{status === 'ready' ? visible.length + (visible.length === 1 ? ' produto' : ' produtos') : ''}</span></div>
        {status === 'loading' && <div className="products" role="status" aria-label="Carregando produtos">
          {[0, 1, 2].map(n => <Skeleton key={n} variant="rounded" height={290} animation="wave"/>)}
        </div>}
        {status === 'error' && <Alert severity="error" action={<Button onClick={refresh}>Tentar novamente</Button>}>Falha ao carregar o catálogo.</Alert>}
        {status === 'ready' && !visible.length && <div className="state-panel"><Icon name="search"/><p>Nenhum produto encontrado.</p>
          <Button onClick={() => { setQuery(''); setFilter('Todos'); }}>Limpar filtros</Button></div>}
        {status === 'ready' && <div className="products">{visible.map(p => {
          const reserved = cart.find(i => i.productId === p.id)?.quantity ?? 0;
          return <ProductRow key={p.id} p={p} reserved={reserved} busy={busy} add={amount => {
            dispatch(setQuantity({productId: p.id, stock: p.stock, quantity: amount + reserved}));
            setNotice({text: describeProduct(p.name).name + ' adicionado à cesta.'});
          }}/>;
        })}</div>}
      </section>
      <div className="desktop-cart" id="cesta" tabIndex={-1}><Cart {...cartProps}/></div>
    </div>
    {!!count && <div className="mobile-cart-bar"><Button onClick={() => setDrawer(true)} variant="contained" fullWidth>
      <Icon name="basket"/><span>Ver cesta · {count} {count === 1 ? 'item' : 'itens'}</span><strong>{status === 'ready' ? money(total) : '—'}</strong>
    </Button></div>}
    <Drawer anchor="bottom" open={mobile && drawer} onClose={closeDrawer} slotProps={{paper: {
      className: 'drawer-paper', 'aria-labelledby': 'cart-title-mobile'
    }}}><Cart {...cartProps} onClose={closeDrawer}/></Drawer>
    <Snackbar open={!!notice && !(mobile && drawer)} autoHideDuration={notice?.orderId ? 8500 : 2700}
      onClose={(_, reason) => { if (reason !== 'clickaway') setNotice(null); }}
      anchorOrigin={{vertical: 'bottom', horizontal: 'left'}} className="shop-notice" key={notice?.text}>
      {notice ? <Alert severity="success" variant="filled" onClose={() => setNotice(null)}
        action={notice.orderId ? <Button component={Link} href="/historico" color="inherit" size="small">Ver compra</Button> : undefined}>{notice.text}</Alert> : undefined}
    </Snackbar>
  </div>;
}
