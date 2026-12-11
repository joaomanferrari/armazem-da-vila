import SvgIcon from '@mui/material/SvgIcon';
const paths = {
  store: 'M3 10h18M5 10v10h14V10M3 10l2-5h14l2 5M10 20v-6h4v6M9 5l-1 5m7-5 1 5',
  basket: 'M3 10h18l-2 9H5l-2-9Zm4 0 5-6 5 6M9 13v3m6-3v3',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20',
  receipt: 'M6 3l2 1 2-1 2 1 2-1 2 1 2-1v18l-2-1-2 1-2-1-2 1-2-1-2 1V3Zm3 6h6m-6 4h6m-6 4h3',
  close: 'm6 6 12 12M18 6 6 18',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  trash: 'M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
};
export default function Icon({name}: {name: keyof typeof paths}) {
  return <SvgIcon fontSize="small" aria-hidden="true"><path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"/></SvgIcon>;
}
