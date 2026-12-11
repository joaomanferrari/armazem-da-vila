import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@mui/material';
import { money, type Product } from '../services/api';
import { describeProduct } from '../services/catalog';
import Icon from './Icon';
import Stepper from './Stepper';
export default function ProductRow({p, reserved, busy, add}: {p: Product; reserved: number; busy: boolean; add: (n: number) => void}) {
  const [wanted, setWanted] = useState(1);
  const remaining = Math.max(0, p.stock - reserved);
  const amount = Math.min(wanted, remaining);
  const {name, unit, category, image, position} = describeProduct(p.name);
  return <article className={'product' + (p.stock ? '' : ' sold-out')} aria-label={name}>
    <div className="product-photo">
      {image ? <Image src={image} alt="" fill unoptimized sizes="(max-width: 420px) 45vw, (max-width: 760px) 45vw, 290px" style={{objectPosition: position}}/>
        : <Icon name="basket"/>}
      {!p.stock && <span className="stock-tag">Esgotado</span>}
    </div>
    <div className="product-content">
      <span className="product-category">{category}</span>
      <h3>{name}</h3>
      <div className="product-stock">{[unit, p.stock ? p.stock + ' disponíveis' : 'Sem estoque'].filter(Boolean).join(' · ')}</div>
      <strong className="product-price">{money(p.priceCents)}</strong>
      <div className="actions">
        <Stepper label={name} value={amount} max={remaining} change={setWanted} disabled={busy}/>
        <Button variant="contained" color="primary" disabled={!amount || busy} onClick={() => { add(amount); setWanted(1); }}>
          {p.stock && !remaining ? 'Limite na cesta' : 'Adicionar'}
        </Button>
      </div>
    </div>
  </article>;
}
