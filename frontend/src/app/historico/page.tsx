'use client';
import { useCallback, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Alert, Button, Skeleton } from '@mui/material';
import { api, money, type Order } from '../../services/api';
import { describeProduct } from '../../services/catalog';
import Icon from '../../components/Icon';

export default function History() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setError(false);
    try { setOrders(await api<Order[]>('orders')); } catch { setError(true); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  return <div className="history shell">
    <div className="history-intro"><span className="eyebrow">Armazém da Vila</span><h1>Histórico de compras</h1>
      <p>Consulte os itens e valores das compras que você finalizou.</p></div>
    {error ? <Alert severity="error" action={<Button onClick={load}>Tentar novamente</Button>}>Falha ao carregar as compras.</Alert>
      : !orders ? <Skeleton variant="rounded" height={150} role="status" aria-label="Carregando compras"/>
      : !orders.length ? <div className="state-panel"><Icon name="receipt"/><p>Nenhuma compra registrada.</p>
        <Button component={Link} href="/" variant="outlined">Ir para o catálogo</Button></div>
      : <div className="orders">{orders.map(order => <article className="receipt" key={order.id}>
        <div className="receipt-heading"><div className="receipt-icon"><Icon name="receipt"/></div>
          <div><h2>Compra #{order.id}</h2><time dateTime={order.purchasedAt}>{new Date(order.purchasedAt).toLocaleString('pt-BR')}</time></div>
          <div className="receipt-total"><span>Total</span><strong>{money(order.totalCents)}</strong></div>
        </div>
        <ul>{order.items.map(item => {
          const {name, unit, image} = describeProduct(item.product.name);
          return <li className="receipt-line" key={item.productId}>
            <div className="cart-photo">{image ? <Image src={image} alt="" width={48} height={48} unoptimized/> : <Icon name="basket"/>}</div>
            <div><b>{name}</b><small>{unit}</small></div>
            <span>{item.quantity} × {money(item.unitPriceCents)}</span>
          </li>;
        })}</ul>
      </article>)}</div>}
  </div>;
}
