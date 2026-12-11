import { IconButton } from '@mui/material';
export default function Stepper({value, min = 1, max, label, change, disabled = false}: {
  value: number; min?: number; max: number; label: string; change: (n: number) => void; disabled?: boolean
}) {
  return <span className="stepper">
    <IconButton size="small" aria-label={'Diminuir ' + label} disabled={disabled || value <= min} onClick={() => change(value - 1)}>−</IconButton>
    <span>{value}</span>
    <IconButton size="small" aria-label={'Aumentar ' + label} disabled={disabled || value >= max} onClick={() => change(value + 1)}>+</IconButton>
  </span>;
}
