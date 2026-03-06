import { Asset } from '@/types';

export const formatCurrency = (value: number, asset: Asset): string => {
  if (asset === 'BRL') return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  if (asset === 'BTC') return `${value.toFixed(8)} BTC`;
  if (asset === 'ETH') return `${value.toFixed(6)} ETH`;
  return `${value.toFixed(2)} USDT`;
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

export const formatShortDate = (date: string): string => {
  return new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};
