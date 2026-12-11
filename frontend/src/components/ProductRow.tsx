import { useState } from 'react';
import { Button } from '@mui/material';
import { money, type Product } from '../services/api';
import Stepper from './Stepper';
export default function ProductRow({p, reserved, busy, add}: {p: Product; reserved: number; busy: boolean; add: (n: number) => void}) {
  const [wanted, setWanted] = useState(1);
  const remaining = Math.max(0, p.stock - reserved);
  const amount = Math.min(wanted, remaining);
  const [name, unit] = p.name.split(' · ');
  return <article className="product" aria-label={name}>
    <div className="product-name"><h3>{name}</h3><small>{unit} · {p.stock ? p.stock + ' disponíveis' : 'Esgotado'}</small></div>
    <strong>{money(p.priceCents)}</strong>
    <div className="actions"><Stepper label={name} value={amount} max={remaining} change={setWanted} disabled={busy}/>
    <Button variant="outlined" size="small" disabled={!amount || busy} onClick={() => { add(amount); setWanted(1); }}>Adicionar</Button></div>
  </article>;
}
