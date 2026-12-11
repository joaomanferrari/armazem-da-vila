import { Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { money, type Product } from '../services/api';
import { setQuantity, type State } from '../store/cart';
import Stepper from './Stepper';
export default function Cart({products, busy, ready, submit}: {products: Product[]; busy: boolean; ready: boolean; submit: () => void}) {
  const cart = useSelector((s: State) => s.cart);
  const dispatch = useDispatch();
  const rows = cart.map(line => ({...line, p: products.find(p => p.id === line.productId)}));
  const total = rows.reduce((sum, line) => sum + (line.p?.priceCents ?? 0) * line.quantity, 0);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const invalid = rows.some(line => !line.p || line.quantity > line.p.stock);
  return <aside aria-labelledby="cart-title"><div className="cart-head"><h2 id="cart-title">Sua cesta</h2><span aria-live="polite">{count} {count === 1 ? 'item' : 'itens'}</span></div>
    {!count && <p className="empty">A cesta está vazia.</p>}
    {rows.map(({productId, quantity, p}) => {
      const update = (n: number) => dispatch(setQuantity({ productId, quantity: n, stock: p?.stock ?? 0 }));
      return <div className="cart-line" key={productId}><b>{p?.name ?? 'Produto #' + productId}</b>
        {ready && (!p || quantity > p.stock) && <p role="alert">Disponível agora: {p?.stock ?? 0}. Ajuste a cesta.</p>}
        <div className="cart-controls"><Stepper label={'na cesta ' + (p?.name ?? productId)} value={quantity} max={p?.stock ?? 0} change={update} disabled={busy || !ready}/>
        <strong>{p ? money(quantity * p.priceCents) : '—'}</strong></div>
        <Button size="small" onClick={() => update(0)} disabled={busy}>Remover</Button></div>;
    })}
    <div className="total"><span>Total estimado</span><strong>{ready ? money(total) : '—'}</strong></div>
    <Button fullWidth variant="contained" disabled={!ready || busy || !count || invalid} onClick={submit}>{busy ? 'Finalizando…' : 'Finalizar compra'}</Button>
  </aside>;
}
