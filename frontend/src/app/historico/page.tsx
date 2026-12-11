'use client';
import { useCallback, useState, useEffect } from 'react';
import { Alert, Button } from '@mui/material';
import { api, money, type Order } from '../../services/api';
export default function History() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setError(false);
    try { setOrders(await api<Order[]>('orders')); } catch { setError(true); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return <><div className="intro"><h1>Histórico de compras</h1></div>
    {error ? <Alert severity="error" action={<Button onClick={load}>Tentar novamente</Button>}>Falha ao carregar as compras.</Alert>
      : !orders ? <p>Carregando compras…</p> : !orders.length ? <p>Nenhuma compra registrada.</p> :
      orders.map(o => <article className="receipt" key={o.id}><div className="cart-head"><h2>Compra #{o.id}</h2><strong>{money(o.totalCents)}</strong></div>
        <p><time dateTime={o.purchasedAt}>{new Date(o.purchasedAt).toLocaleString('pt-BR')}</time></p>
        {o.items.map(i => <div className="receipt-line" key={i.productId}><b>{i.product.name}</b><span>{i.quantity} × {money(i.unitPriceCents)}</span></div>)}</article>)}</>;
}
