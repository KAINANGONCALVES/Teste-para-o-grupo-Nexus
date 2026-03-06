import React, { useMemo, useState } from 'react';
import { useAppState } from '@/context/AppContext';
import { Asset, MovementType } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { formatShortDate, formatCurrency } from '@/utils/format';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

const assets: Asset[] = ['BRL', 'BTC', 'ETH', 'USDT'];

interface Props {
  type: MovementType;
}

const MovementForm: React.FC<Props> = ({ type }) => {
  const { users, movements, addMovement } = useAppState();
  const [userId, setUserId] = useState('');
  const [asset, setAsset] = useState<Asset>('BRL');
  const [amount, setAmount] = useState('');
  const [observation, setObservation] = useState('');

  const title = type === 'DEPOSIT' ? 'Depósito' : 'Saque';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !amount || Number(amount) <= 0) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const result = addMovement(userId, type, asset, Number(amount), observation || undefined);
    if (result.success) {
      toast.success(`${title} realizado com sucesso!`);
      setAmount('');
      setObservation('');
    } else {
      toast.error(result.error);
    }
  };

  const selectedUser = users.find(u => u.id === userId);
  const decimalsMap: Record<Asset, number> = { BRL: 2, BTC: 8, ETH: 6, USDT: 2 };
  const stepMap: Record<Asset, string> = { BRL: '0.01', BTC: '0.00000001', ETH: '0.000001', USDT: '0.01' };
  const quickAddMap: Record<Asset, number[]> = {
    BRL: [100, 500, 1000],
    BTC: [0.001, 0.01, 0.1],
    ETH: [0.01, 0.1, 1],
    USDT: [100, 500, 1000],
  };
  const currentBalance = selectedUser ? selectedUser.balances[asset] : 0;
  const parsedAmount = Number(amount) || 0;
  const newBalance = type === 'DEPOSIT' ? currentBalance + parsedAmount : currentBalance - parsedAmount;
  const amountInvalid =
    !userId || parsedAmount <= 0 || (type === 'WITHDRAW' && parsedAmount > currentBalance);
  const handleAmountChange = (raw: string) => {
    const normalized = raw.replace(/[^\d.,]/g, '').replace(',', '.');
    if (normalized === '') { setAmount(''); return; }
    const decs = decimalsMap[asset];
    const [intPart, fracPart = ''] = normalized.split('.');
    const trimmed = `${intPart}${fracPart ? '.' + fracPart.slice(0, decs) : ''}`;
    setAmount(trimmed);
  };
  const addQuick = (val: number) => {
    const sum = (Number(amount) || 0) + val;
    setAmount(sum.toFixed(decimalsMap[asset]));
  };

  const assetSummary: Record<Asset, string[]> = {
    BRL: [
      'BRL é a moeda fiduciária brasileira.',
      'Usada para depósitos e saques locais.',
      'Sem volatilidade cambial de criptoativos.',
      'Conversões para cripto seguem taxa vigente.',
      'Ideal para entrada/saída do sistema.',
    ],
    BTC: [
      'Bitcoin é o primeiro criptoativo.',
      'Oferta limitada a 21 milhões de BTC.',
      'Alta volatilidade e liquidez global.',
      'Muito usado como reserva de valor.',
      'Taxas de rede variam conforme demanda.',
    ],
    ETH: [
      'Ethereum é uma plataforma de contratos.',
      'Base de muitos aplicativos descentralizados.',
      'Suporta tokens e finanças programáveis.',
      'Transações podem ter taxas de gás variáveis.',
      'Amplamente adotado por desenvolvedores.',
    ],
    USDT: [
      'USDT é uma stablecoin pareada em USD.',
      'Baixa volatilidade comparada a cripto voláteis.',
      'Útil para proteção contra variações de preço.',
      'Alta liquidez em várias redes e mercados.',
      'Facilita transferências e conversões rápidas.',
    ],
  };

  const historyData = useMemo(() => {
    const list = movements
      .filter(m => m.type === type && m.asset === asset)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    const byDay = new Map<string, number>();
    for (const m of list) {
      const key = new Date(m.createdAt).toISOString().slice(0, 10);
      byDay.set(key, (byDay.get(key) || 0) + m.amount);
    }
    return Array.from(byDay.entries()).map(([date, value]) => ({
      date: formatShortDate(date),
      value,
    }));
  }, [movements, asset]);

  return (
    <div className="mx-auto max-w-lg animate-fade-in">
      <div className="card-dashboard">
        <h3 className="mb-6 text-lg font-semibold">{title}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Usuário</label>
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger><SelectValue placeholder="Selecione um usuário" /></SelectTrigger>
              <SelectContent>
                {users.map(u => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Ativo</label>
            <Select value={asset} onValueChange={v => setAsset(v as Asset)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {assets.map(a => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedUser && (
            <div className="text-xs text-muted-foreground">
              <span className="mr-3">Saldo atual: <span className="font-mono">{formatCurrency(currentBalance, asset)}</span></span>
              <span>Após {title.toLowerCase()}: <span className="font-mono">{formatCurrency(Math.max(0, newBalance), asset)}</span></span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">Valor</label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={e => handleAmountChange(e.target.value)}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {quickAddMap[asset].map(v => (
                <Button key={v} type="button" variant="outline" size="sm" onClick={() => addQuick(v)}>
                  +{asset === 'BRL' || asset === 'USDT' ? formatCurrency(v, asset) : v}
                </Button>
              ))}
              <span className="ml-auto text-[11px] text-muted-foreground">Precisão: {decimalsMap[asset]} casas decimais • Step {stepMap[asset]}</span>
            </div>
            {type === 'WITHDRAW' && parsedAmount > currentBalance && (
              <p className="mt-2 text-xs text-destructive">Saldo insuficiente para saque deste ativo.</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Observação (opcional)</label>
            <Textarea
              placeholder="Adicione uma nota..."
              value={observation}
              onChange={e => setObservation(e.target.value)}
              rows={3}
            />
          </div>

          <Button type="submit" className="w-full" disabled={amountInvalid}>
            Confirmar {title}
          </Button>
        </form>
      </div>
      {(type === 'DEPOSIT' || type === 'WITHDRAW') && (
        <div className="card-dashboard mt-4">
          <h4 className="mb-4 text-base font-semibold text-center">
            {type === 'DEPOSIT' ? 'Histórico de depósitos' : 'Histórico de saques'} ({asset})
          </h4>
          <div className="mb-4 w-full flex justify-center">
            <div className="max-w-md">
              <p className="text-xs text-muted-foreground text-justify">
                {assetSummary[asset].slice(0, 5).join(' ')}
              </p>
            </div>
          </div>
          <ChartContainer
            config={{
              value: { label: 'Valor' },
            }}
          >
            <LineChart data={historyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(v: number) => asset === 'BRL' ? `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : v.toLocaleString('pt-BR')} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => (
                      <span className="font-mono font-medium">
                        {formatCurrency(Number(value), asset)}
                      </span>
                    )}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={type === 'WITHDRAW' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
          {historyData.length === 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              {type === 'DEPOSIT' ? 'Nenhum depósito' : 'Nenhum saque'} registrado para este ativo.
            </p>
          )}
          {selectedUser && (
            <div className="mt-4">
              <h5 className="mb-2 text-sm font-semibold text-center">Últimas 5 do usuário ({asset})</h5>
              <div className="space-y-2">
                {[...movements]
                  .filter(m => m.userId === userId && m.asset === asset && m.type === type)
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, 5)
                  .map(m => (
                    <div key={m.id} className="flex items-center justify-between rounded-md border p-2">
                      <span className="text-xs text-muted-foreground">{formatShortDate(m.createdAt)}</span>
                      <span className={type === 'DEPOSIT' ? 'text-success font-mono text-xs' : 'text-destructive font-mono text-xs'}>
                        {type === 'DEPOSIT' ? '+' : '-'}{formatCurrency(m.amount, m.asset)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MovementForm;
