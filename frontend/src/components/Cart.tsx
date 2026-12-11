import { Alert, Button, IconButton } from '@mui/material';
import Image from 'next/image';
import { useDispatch, useSelector } from 'react-redux';
import { money, type Product } from '../services/api';
import { describeProduct } from '../services/catalog';
import { setQuantity, type State } from '../store/cart';
import Icon from './Icon';
import Stepper from './Stepper';

export default function Cart({products, busy, ready, error, submit, onClose}: {
  products: Product[]; busy: boolean; ready: boolean; error: string; submit: () => void; onClose?: () => void;
}) {
  const cart = useSelector((s: State) => s.cart);
  const dispatch = useDispatch();
  const rows = cart.map(line => ({...line, p: products.find(p => p.id === line.productId)}));
  const total = rows.reduce((sum, line) => sum + (line.p?.priceCents ?? 0) * line.quantity, 0);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const invalid = rows.some(line => !line.p || line.quantity > line.p.stock);
  const titleId = onClose ? 'cart-title-mobile' : 'cart-title';
  return <aside className="basket" aria-labelledby={titleId}>
    <div className="basket-heading"><div className="basket-heading-icon"><Icon name="basket"/></div>
      <div><h2 id={titleId}>Sua cesta</h2><span aria-live="polite">{count} {count === 1 ? 'item' : 'itens'}</span></div>
      {onClose && <IconButton onClick={onClose} aria-label="Fechar cesta" autoFocus><Icon name="close"/></IconButton>}
    </div>
    {!count && <div className="empty-basket"><div><Icon name="basket"/></div><p>A cesta está vazia.</p><small>Adicione produtos do catálogo para começar.</small></div>}
    <div className="basket-lines">{rows.map(({productId, quantity, p}) => {
      const update = (n: number) => dispatch(setQuantity({ productId, quantity: n, stock: p?.stock ?? 0 }));
      const {name, unit, image} = describeProduct(p?.name ?? 'Produto #' + productId);
      return <div className="cart-line" key={productId}>
        <div className="cart-photo">{image ? <Image src={image} alt="" width={48} height={48} unoptimized/> : <Icon name="basket"/>}</div>
        <div className="cart-detail"><b>{name}</b><small>{unit}</small>
          {ready && (!p || quantity > p.stock) && <p role="alert">Disponível agora: {p?.stock ?? 0}. Ajuste a cesta.</p>}
          <div className="cart-controls"><Stepper label={'na cesta ' + (p?.name ?? productId)} value={quantity} max={p?.stock ?? 0} change={update} disabled={busy || !ready}/>
            <strong>{p ? money(quantity * p.priceCents) : '—'}</strong></div>
        </div>
        <IconButton title="Remover" aria-label={'Remover ' + name} onClick={() => update(0)} disabled={busy}><Icon name="trash"/></IconButton>
      </div>;
    })}</div>
    <div className="basket-footer">
      {error && <Alert severity="error">{error}</Alert>}
      <div className="total"><span>Total estimado</span><strong>{ready ? money(total) : '—'}</strong></div>
      <Button fullWidth variant="contained" disabled={!ready || busy || !count || invalid} onClick={submit}>
        {busy ? 'Finalizando…' : 'Finalizar compra'}{!busy && <Icon name="arrow"/>}
      </Button>
    </div>
  </aside>;
}
