import { IconButton } from '@mui/material';
import Icon from './Icon';
export default function Stepper({value, min = 1, max, label, change, disabled = false}: {
  value: number; min?: number; max: number; label: string; change: (n: number) => void; disabled?: boolean
}) {
  return <span className="stepper" role="group" aria-label={'Quantidade: ' + label}>
    <IconButton aria-label={'Diminuir ' + label} disabled={disabled || value <= min} onClick={() => change(value - 1)}><Icon name="minus"/></IconButton>
    <span>{value}</span>
    <IconButton aria-label={'Aumentar ' + label} disabled={disabled || value >= max} onClick={() => change(value + 1)}><Icon name="plus"/></IconButton>
  </span>;
}
