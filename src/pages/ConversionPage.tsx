import React, { useEffect, useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { formatShortDate } from '@/utils/format';

const coins = [
  { id: 'bitcoin', label: 'Bitcoin (BTC)' },
  { id: 'ethereum', label: 'Ethereum (ETH)' },
  { id: 'tether', label: 'Tether (USDT)' },
  { id: 'brl', label: 'Real (BRL)' },
  { id: 'usd', label: 'Dólar (USD)' },
];

const ConversionPage: React.FC = () => {
  const [from, setFrom] = useState('bitcoin');
  const [to, setTo] = useState('brl');
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState<{ converted: number; rate: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [histLoadingFrom, setHistLoadingFrom] = useState(false);
  const [histLoadingTo, setHistLoadingTo] = useState(false);
  const [historyFrom, setHistoryFrom] = useState<Array<{ date: string; value: number }>>([]);
  const [historyTo, setHistoryTo] = useState<Array<{ date: string; value: number }>>([]);
  const decimalsMap: Record<string, number> = { brl: 2, usd: 2, tether: 2, bitcoin: 8, ethereum: 6 };
  const stepMap: Record<string, string> = { brl: '0.01', usd: '0.01', tether: '0.01', bitcoin: '0.00000001', ethereum: '0.000001' };
  const baseFrom = useMemo<'brl' | 'usd'>(() => ((to === 'brl' || to === 'usd') ? (to as 'brl' | 'usd') : 'usd'), [to]);
  const baseTo = useMemo<'brl' | 'usd'>(() => ((from === 'brl' || from === 'usd') ? (from as 'brl' | 'usd') : 'usd'), [from]);

  const isFiat = (id: string) => ['brl', 'usd'].includes(id);
  const handleAmountMask = (raw: string) => {
    const normalized = raw.replace(/[^\d.,]/g, '').replace(',', '.');
    if (normalized === '') { setAmount(''); return; }
    const decs = decimalsMap[from] ?? 2;
    const [intPart, fracPart = ''] = normalized.split('.');
    const trimmed = `${intPart}${fracPart ? '.' + fracPart.slice(0, decs) : ''}`;
    setAmount(trimmed);
  };
  const formatFiat = (val: number, base: 'brl' | 'usd') =>
    base === 'brl'
      ? `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`
      : `US$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;

  const handleConvert = async () => {
    if (!amount || Number(amount) <= 0) {
      toast.error('Informe um valor válido');
      return;
    }
    if (from === to) {
      toast.error('Selecione moedas diferentes');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      if (isFiat(from) && isFiat(to)) {
        // fiat-to-fiat: get BTC price in both currencies and derive rate
        const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=brl,usd');
        if (!res.ok) throw new Error('Erro na API. Tente novamente em alguns segundos.');
        const data = await res.json();
        const fromRate = data.bitcoin?.[from];
        const toRate = data.bitcoin?.[to];
        if (!fromRate || !toRate) throw new Error('Par não suportado');
        const rate = toRate / fromRate;
        setResult({ converted: Number(amount) * rate, rate });
      } else if (isFiat(from) && !isFiat(to)) {
        // fiat-to-crypto: get crypto price in fiat, then invert
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${to}&vs_currencies=${from}`);
        if (!res.ok) throw new Error('Erro na API. Tente novamente em alguns segundos.');
        const data = await res.json();
        const rate = data[to]?.[from];
        if (!rate) throw new Error('Par não suportado');
        setResult({ converted: Number(amount) / rate, rate: 1 / rate });
      } else if (!isFiat(from) && isFiat(to)) {
        // crypto-to-fiat
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${from}&vs_currencies=${to}`);
        if (!res.ok) throw new Error('Erro na API. Tente novamente em alguns segundos.');
        const data = await res.json();
        const rate = data[from]?.[to];
        if (!rate) throw new Error('Par não suportado');
        setResult({ converted: Number(amount) * rate, rate });
      } else {
        // crypto-to-crypto: get both in usd
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${from},${to}&vs_currencies=usd`);
        if (!res.ok) throw new Error('Erro na API. Tente novamente em alguns segundos.');
        const data = await res.json();
        const fromRate = data[from]?.usd;
        const toRate = data[to]?.usd;
        if (!fromRate || !toRate) throw new Error('Par não suportado');
        const rate = fromRate / toRate;
        setResult({ converted: Number(amount) * rate, rate });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao converter';
      toast.error(msg.includes('NetworkError') ? 'Limite de requisições atingido. Aguarde alguns segundos.' : msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const days = 30;
    const vsFrom = baseFrom;
    const vsTo = baseTo;
    const loadFrom = async () => {
      setHistLoadingFrom(true);
      setHistoryFrom([]);
      try {
        if (!isFiat(from)) {
          const res = await fetch(`https://api.coingecko.com/api/v3/coins/${from}/market_chart?vs_currency=${vsFrom}&days=${days}&interval=daily`);
          if (!res.ok) throw new Error('Erro ao carregar histórico origem');
          const data = await res.json();
          const prices: [number, number][] = data.prices || [];
          setHistoryFrom(prices.map(([ts, price]) => ({ date: formatShortDate(new Date(ts).toISOString()), value: price })));
        } else {
          const baseVs = vsFrom === 'brl' ? 'brl' : 'usd';
          const otherVs = baseVs === 'brl' ? 'usd' : 'brl';
          const [resBase, resOther] = await Promise.all([
            fetch(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=${baseVs}&days=${days}&interval=daily`),
            fetch(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=${otherVs}&days=${days}&interval=daily`),
          ]);
          if (!resBase.ok || !resOther.ok) throw new Error('Erro ao carregar histórico origem');
          const dataBase = await resBase.json();
          const dataOther = await resOther.json();
          const pBase: [number, number][] = dataBase.prices || [];
          const pOther: [number, number][] = dataOther.prices || [];
          const len = Math.min(pBase.length, pOther.length);
          const arr = [];
          for (let i = 0; i < len; i++) {
            const ts = pBase[i][0];
            const rate = baseVs === 'usd' ? pBase[i][1] / pOther[i][1] : pOther[i][1] / pBase[i][1];
            arr.push({ date: formatShortDate(new Date(ts).toISOString()), value: rate });
          }
          setHistoryFrom(arr);
        }
      } catch (err) {
        setHistoryFrom([]);
      } finally {
        setHistLoadingFrom(false);
      }
    };
    const loadTo = async () => {
      setHistLoadingTo(true);
      setHistoryTo([]);
      try {
        if (!isFiat(to)) {
          const res = await fetch(`https://api.coingecko.com/api/v3/coins/${to}/market_chart?vs_currency=${vsTo}&days=${days}&interval=daily`);
          if (!res.ok) throw new Error('Erro ao carregar histórico destino');
          const data = await res.json();
          const prices: [number, number][] = data.prices || [];
          setHistoryTo(prices.map(([ts, price]) => ({ date: formatShortDate(new Date(ts).toISOString()), value: price })));
        } else {
          const baseVs = vsTo === 'brl' ? 'brl' : 'usd';
          const otherVs = baseVs === 'brl' ? 'usd' : 'brl';
          const [resBase, resOther] = await Promise.all([
            fetch(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=${baseVs}&days=${days}&interval=daily`),
            fetch(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=${otherVs}&days=${days}&interval=daily`),
          ]);
          if (!resBase.ok || !resOther.ok) throw new Error('Erro ao carregar histórico destino');
          const dataBase = await resBase.json();
          const dataOther = await resOther.json();
          const pBase: [number, number][] = dataBase.prices || [];
          const pOther: [number, number][] = dataOther.prices || [];
          const len = Math.min(pBase.length, pOther.length);
          const arr = [];
          for (let i = 0; i < len; i++) {
            const ts = pBase[i][0];
            const rate = baseVs === 'usd' ? pBase[i][1] / pOther[i][1] : pOther[i][1] / pBase[i][1];
            arr.push({ date: formatShortDate(new Date(ts).toISOString()), value: rate });
          }
          setHistoryTo(arr);
        }
      } catch (err) {
        setHistoryTo([]);
      } finally {
        setHistLoadingTo(false);
      }
    };
    loadFrom();
    loadTo();
  }, [from, to]);

  const getLabel = (id: string) => coins.find(c => c.id === id)?.label ?? id;
  const labelFrom = useMemo(() => {
    const vsLabel = baseFrom === 'brl' ? 'Real (BRL)' : 'Dólar (USD)';
    return `Histórico: ${getLabel(from)} em ${vsLabel}`;
  }, [from, baseFrom]);
  const labelTo = useMemo(() => {
    const vsLabel = baseTo === 'brl' ? 'Real (BRL)' : 'Dólar (USD)';
    return `Histórico: ${getLabel(to)} em ${vsLabel}`;
  }, [to, baseTo]);

  return (
    <div className="mx-auto max-w-lg animate-fade-in">
      <div className="card-dashboard">
        <h3 className="mb-6 text-lg font-semibold">Conversão de moedas</h3>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Moeda origem</label>
            <Select value={from} onValueChange={setFrom}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {coins.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Moeda destino</label>
            <Select value={to} onValueChange={setTo}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {coins.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Valor</label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={e => handleAmountMask(e.target.value)}
            />
            <span className="mt-2 block text-[11px] text-muted-foreground">
              Precisão: {decimalsMap[from] ?? 2} casas decimais • Step {stepMap[from] ?? '0.01'}
            </span>
          </div>

          <Button onClick={handleConvert} disabled={loading} className="w-full">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Converter
          </Button>

          {result && (
            <div className="rounded-lg border bg-muted p-4 space-y-2">
              <p className="text-sm text-muted-foreground">Resultado:</p>
              <p className="stat-value">{result.converted.toLocaleString('pt-BR', { maximumFractionDigits: 8 })} {getLabel(to)}</p>
              <p className="text-xs text-muted-foreground">
                Taxa: 1 {getLabel(from)} = {result.rate.toLocaleString('pt-BR', { maximumFractionDigits: 8 })} {getLabel(to)}
              </p>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="card-dashboard">
              <h4 className="mb-2 text-base font-semibold text-center">{labelFrom}</h4>
              {histLoadingFrom ? (
                <p className="text-center text-sm text-muted-foreground">Carregando gráfico...</p>
              ) : historyFrom.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">Sem dados.</p>
              ) : (
                <ChartContainer config={{ value: { label: 'Valor' } }}>
                  <LineChart data={historyFrom}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(v: number) => formatFiat(v, baseFrom)} />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => (
                            <span className="font-mono font-medium">{formatFiat(Number(value), baseFrom)}</span>
                          )}
                        />
                      }
                    />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ChartContainer>
              )}
            </div>
            <div className="card-dashboard">
              <h4 className="mb-2 text-base font-semibold text-center">{labelTo}</h4>
              {histLoadingTo ? (
                <p className="text-center text-sm text-muted-foreground">Carregando gráfico...</p>
              ) : historyTo.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">Sem dados.</p>
              ) : (
                <ChartContainer config={{ value: { label: 'Valor' } }}>
                  <LineChart data={historyTo}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(v: number) => formatFiat(v, baseTo)} />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => (
                            <span className="font-mono font-medium">{formatFiat(Number(value), baseTo)}</span>
                          )}
                        />
                      }
                    />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ChartContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversionPage;
