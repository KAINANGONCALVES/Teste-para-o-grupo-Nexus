import React, { useMemo, useState } from 'react';
import { useAppState } from '@/context/AppContext';
import { formatCurrency, formatDate } from '@/utils/format';
import { ArrowDownCircle, ArrowUpCircle, Trophy, Medal, ChevronDown, ChevronUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Asset, MovementType } from '@/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarDays, User as UserIcon } from 'lucide-react';
import { CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import type { DateRange } from 'react-day-picker';

const MovementsPage: React.FC = () => {
  const { movements } = useAppState();

  const [tableAsset, setTableAsset] = useState<'ALL' | Asset>('ALL');
  const [tableType, setTableType] = useState<'ALL' | MovementType>('ALL');
  const [topCriteria, setTopCriteria] = useState<'value' | 'recent' | 'deposit' | 'withdraw'>('value');
  const [tableUserId, setTableUserId] = useState<'ALL' | string>('ALL');
  const [userPickerOpen, setUserPickerOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filteredLast30 = useMemo(() => {
    const data = movements.filter(m => {
      const assetOk = tableAsset === 'ALL' ? true : m.asset === tableAsset;
      const typeOk = tableType === 'ALL' ? true : m.type === tableType;
      const userOk = tableUserId === 'ALL' ? true : m.userId === tableUserId;
      const dateOk =
        dateRange?.from && dateRange?.to
          ? (() => {
              const d = new Date(m.createdAt);
              const from = new Date(dateRange.from as Date);
              const to = new Date(dateRange.to as Date);
              from.setHours(0, 0, 0, 0);
              to.setHours(23, 59, 59, 999);
              return d >= from && d <= to;
            })()
          : true;
      return assetOk && typeOk && userOk && dateOk;
    });
    const sorted = data.sort((a, b) => {
      const cmp =
        sortBy === 'date'
          ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          : Math.abs(a.amount) - Math.abs(b.amount);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return sorted.slice(0, 30);
  }, [movements, tableAsset, tableType, tableUserId, dateRange, sortBy, sortDir]);

  const top5 = useMemo(() => {
    let base = [...filteredLast30];
    if (topCriteria === 'deposit') base = base.filter(m => m.type === 'DEPOSIT');
    if (topCriteria === 'withdraw') base = base.filter(m => m.type === 'WITHDRAW');
    if (topCriteria === 'recent') {
      return base.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
    }
    return base.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount)).slice(0, 5);
  }, [filteredLast30, topCriteria]);

  const soldTop3 = useMemo((): { asset: Asset; total: number }[] => {
    const totals: Record<string, number> = {};
    for (const m of filteredLast30) {
      if (m.type === 'WITHDRAW') {
        totals[m.asset] = (totals[m.asset] ?? 0) + Math.abs(m.amount);
      }
    }
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([asset, total]) => ({ asset: asset as Asset, total }));
  }, [filteredLast30]);

  const [openTop, setOpenTop] = useState(true);
  const [openSold, setOpenSold] = useState(true);
  const chartData = useMemo(() => soldTop3.map(s => ({ name: s.asset, sold: s.total })), [soldTop3]);

  const summary = useMemo(() => {
    const totals: Record<Asset, { dep: number; wd: number }> = {
      BRL: { dep: 0, wd: 0 },
      BTC: { dep: 0, wd: 0 },
      ETH: { dep: 0, wd: 0 },
      USDT: { dep: 0, wd: 0 },
    };
    for (const m of filteredLast30) {
      const key = m.asset;
      if (m.type === 'DEPOSIT') {
        totals[key].dep += Math.abs(m.amount);
      } else {
        totals[key].wd += Math.abs(m.amount);
      }
    }
    const count = filteredLast30.length;
    return { totals, count };
  }, [filteredLast30]);

  const rowTotals = useMemo(() => {
    let dep = 0;
    let wd = 0;
    for (const m of filteredLast30) {
      if (m.type === 'DEPOSIT') dep += Math.abs(m.amount);
      else wd += Math.abs(m.amount);
    }
    return { dep, wd, net: dep - wd };
  }, [filteredLast30]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
          onClick={() => { setOpenTop(true); setOpenSold(true); }}
        >
          Expandir todos
        </button>
        <button
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
          onClick={() => { setOpenTop(false); setOpenSold(false); }}
        >
          Recolher todos
        </button>
      </div>
      <Collapsible open={openTop} onOpenChange={setOpenTop}>
        <div className="card-dashboard">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Trophy className="h-5 w-5 text-warning" />
              Top 5 movimentações (últimas 30)
            </h3>
            <CollapsibleTrigger asChild>
              <button className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-sm hover:bg-accent hover:text-accent-foreground">
                {openTop ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                {openTop ? 'Recolher' : 'Expandir'}
              </button>
            </CollapsibleTrigger>
          </div>
          <div className="mb-3 grid gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Critério</label>
              <Select value={topCriteria} onValueChange={(v) => setTopCriteria(v as 'value' | 'recent' | 'deposit' | 'withdraw')}>
                <SelectTrigger><SelectValue placeholder="Selecionar critério" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="value">Maior valor</SelectItem>
                  <SelectItem value="recent">Mais recentes</SelectItem>
                  <SelectItem value="deposit">Só depósitos</SelectItem>
                  <SelectItem value="withdraw">Só saques</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <CollapsibleContent className="space-y-3">
            {top5.map((m, idx) => {
              const isDeposit = m.type === 'DEPOSIT';
              const Icon = isDeposit ? ArrowDownCircle : ArrowUpCircle;
              const color = isDeposit ? 'text-success' : 'text-destructive';
              return (
                <div key={`${m.id}-top-${idx}`} className="flex items-center gap-3 rounded-lg border p-3">
                  {idx < 3 && (
                    <div className="flex items-center justify-center rounded-md bg-muted/50 p-1">
                      <Medal
                        className={cn(
                          'h-5 w-5',
                          idx === 0 && 'text-yellow-500',
                          idx === 1 && 'text-slate-400',
                          idx === 2 && 'text-amber-700',
                        )}
                      />
                    </div>
                  )}
                  <div className={cn('flex items-center justify-center rounded-md', isDeposit ? 'bg-success/10' : 'bg-destructive/10')}>
                    <Icon className={cn('h-5 w-5', color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium">{m.userName}</p>
                    <p className="text-xs text-muted-foreground">{m.asset} • {formatDate(m.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className={cn('font-mono text-sm font-semibold', color)}>
                      {isDeposit ? '+' : '-'}{formatCurrency(m.amount, m.asset)}
                    </p>
                  </div>
                </div>
              );
            })}
          </CollapsibleContent>
        </div>
      </Collapsible>

      <Collapsible open={openSold} onOpenChange={setOpenSold}>
        <div className="card-dashboard">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold">Top 3 moedas mais vendidas (últimas 30)</h3>
            <CollapsibleTrigger asChild>
              <button className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-sm hover:bg-accent hover:text-accent-foreground">
                {openSold ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                {openSold ? 'Recolher' : 'Expandir'}
              </button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className="space-y-3">
            {soldTop3.map((item, idx) => (
              <div key={`sold-${item.asset}-${idx}`} className="flex items-center gap-3 rounded-lg border p-3">
                <div className="flex items-center justify-center rounded-md bg-muted/50 p-1">
                  <Medal
                    className={cn(
                      'h-5 w-5',
                      idx === 0 && 'text-yellow-500',
                      idx === 1 && 'text-slate-400',
                      idx === 2 && 'text-amber-700',
                    )}
                  />
                </div>
                <div className="flex items-center justify-center rounded-md bg-destructive/10">
                  <ArrowUpCircle className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium">{item.asset}</p>
                  <p className="text-xs text-muted-foreground">Vendido • últimas 30</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-semibold text-destructive">
                    -{formatCurrency(item.total, item.asset as Asset)}
                  </p>
                </div>
              </div>
            ))}
            {soldTop3.length === 0 && (
              <div className="rounded-lg border p-6 text-center text-muted-foreground">Sem vendas nas últimas 30</div>
            )}
            {soldTop3.length > 0 && (
              <div className="mt-3">
                <ChartContainer
                  config={{
                    sold: { label: 'Vendido', color: 'hsl(var(--destructive))' },
                  }}
                  className="h-40"
                >
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="sold" fill="var(--color-sold)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </div>
            )}
          </CollapsibleContent>
        </div>
      </Collapsible>

      <div className="card-dashboard overflow-x-auto">
        <h3 className="mb-4 text-base font-semibold text-center">Últimas 30 movimentações</h3>
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          {tableAsset === 'ALL' ? (
            (['BRL','BTC','ETH','USDT'] as Asset[]).map(a => {
              const dep = summary.totals[a].dep;
              const wd = summary.totals[a].wd;
              const net = dep - wd;
              return (
                <Badge key={`sum-${a}`} variant="secondary" className="gap-1">
                  <span className="font-medium">{a}</span>
                  <span>• Dep: {formatCurrency(dep, a)}</span>
                  <span>• Saq: {formatCurrency(wd, a)}</span>
                  <span>• Saldo: {formatCurrency(net, a)}</span>
                </Badge>
              );
            })
          ) : (
            <>
              <Badge variant="secondary">Depósitos: {formatCurrency(summary.totals[tableAsset].dep, tableAsset)}</Badge>
              <Badge variant="secondary">Saques: {formatCurrency(summary.totals[tableAsset].wd, tableAsset)}</Badge>
              <Badge variant="secondary">Saldo: {formatCurrency(summary.totals[tableAsset].dep - summary.totals[tableAsset].wd, tableAsset)}</Badge>
              <Badge variant="outline">{summary.count} movimentações</Badge>
            </>
          )}
        </div>
        <div className="mb-3 grid gap-2 sm:grid-cols-4 sm:items-end">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Ativo</label>
            <Select value={tableAsset} onValueChange={(v) => setTableAsset(v as 'ALL' | Asset)}>
              <SelectTrigger><SelectValue placeholder="Selecionar ativo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos</SelectItem>
                <SelectItem value="BRL">BRL</SelectItem>
                <SelectItem value="BTC">BTC</SelectItem>
                <SelectItem value="ETH">ETH</SelectItem>
                <SelectItem value="USDT">USDT</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Tipo</label>
            <Select value={tableType} onValueChange={(v) => setTableType(v as 'ALL' | MovementType)}>
              <SelectTrigger><SelectValue placeholder="Selecionar tipo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos</SelectItem>
                <SelectItem value="DEPOSIT">Depósito</SelectItem>
                <SelectItem value="WITHDRAW">Saque</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col">
            <label className="mb-1 block text-xs text-muted-foreground">Usuário</label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="h-10 w-full justify-start"
                onClick={() => setUserPickerOpen(true)}
              >
                <UserIcon className="mr-2 h-4 w-4 opacity-60" />
                {tableUserId === 'ALL' ? 'Todos' : (movements.find(m => m.userId === tableUserId)?.userName || 'Selecionar')}
              </Button>
              {tableUserId !== 'ALL' && (
                <Button variant="ghost" className="h-10" onClick={() => setTableUserId('ALL')}>Limpar</Button>
              )}
            </div>
          </div>
          <div className="flex flex-col">
            <label className="mb-1 block text-xs text-muted-foreground">Período</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-10 justify-start">
                  <CalendarDays className="mr-2 h-4 w-4 opacity-60" />
                  {dateRange?.from && dateRange?.to
                    ? `${formatDate(dateRange.from.toISOString())} — ${formatDate(dateRange.to.toISOString())}`
                    : 'Selecionar intervalo'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={(range) => setDateRange(range || undefined)}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className="mb-3 flex items-center gap-2">
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">Ordenar por</label>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'date' | 'amount')}>
              <SelectTrigger className="h-9 w-36"><SelectValue placeholder="Ordenação" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Data</SelectItem>
                <SelectItem value="amount">Valor</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="h-9" onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}>
              <ArrowUpDown className="mr-2 h-4 w-4" />
              {sortDir === 'asc' ? 'Asc' : 'Desc'}
            </Button>
          </div>
        </div>
        <div className="mb-3 flex items-center justify-center gap-2">
          <Button
            variant={tableType === 'DEPOSIT' ? 'secondary' : 'outline'}
            className="h-8 rounded-full px-3 text-xs"
            onClick={() => setTableType('DEPOSIT')}
          >
            Depósito
          </Button>
          <Button
            variant={tableType === 'WITHDRAW' ? 'destructive' : 'outline'}
            className="h-8 rounded-full px-3 text-xs"
            onClick={() => setTableType('WITHDRAW')}
          >
            Saque
          </Button>
          <Button
            variant={tableType === 'ALL' ? 'secondary' : 'ghost'}
            className="h-8 rounded-full px-3 text-xs"
            onClick={() => setTableType('ALL')}
          >
            Todos
          </Button>
        </div>
        <div className="mb-3 flex items-center gap-2">
          <Button
            variant="outline"
            className="h-10"
            disabled={filteredLast30.length === 0}
            onClick={() => {
              const headers = ['usuario', 'tipo', 'ativo', 'valor', 'data', 'observacao'] as const;
              const rows = filteredLast30.map(m => ({
                usuario: m.userName,
                tipo: m.type,
                ativo: m.asset,
                valor: m.amount,
                data: formatDate(m.createdAt),
                observacao: m.observation ?? '',
              }));
              const csv = [
                headers.join(','),
                ...rows.map(r => {
                  const values = [
                    r.usuario,
                    r.tipo,
                    r.ativo,
                    r.valor,
                    r.data,
                    r.observacao,
                  ];
                  return values.map(v => {
                    const s = String(v ?? '');
                    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
                      return `"${s.replace(/"/g, '""')}"`;
                    }
                    return s;
                  }).join(',');
                }),
              ].join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'movimentacoes_ultimas_30.csv';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Exportar CSV
          </Button>
          <Button
            variant="outline"
            className="h-10"
            disabled={filteredLast30.length === 0}
            onClick={() => {
              const rows = filteredLast30.map(m => ({
                usuario: m.userName,
                tipo: m.type === 'DEPOSIT' ? 'Depósito' : 'Saque',
                ativo: m.asset,
                valor: formatCurrency(m.amount, m.asset),
                data: formatDate(m.createdAt),
                observacao: m.observation ?? '',
              }));
              const table = [
                '<table border="1"><thead><tr>',
                '<th>Usuário</th><th>Tipo</th><th>Ativo</th><th>Valor</th><th>Data</th><th>Observação</th>',
                '</tr></thead><tbody>',
                ...rows.map(r => `<tr><td>${r.usuario}</td><td>${r.tipo}</td><td>${r.ativo}</td><td>${r.valor}</td><td>${r.data}</td><td>${r.observacao}</td></tr>`),
                '</tbody></table>',
              ].join('');
              const blob = new Blob([table], { type: 'application/vnd.ms-excel' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'movimentacoes_ultimas_30.xls';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Exportar XLS
          </Button>
          <Button
            variant="ghost"
            className="h-10"
            onClick={() => {
              setTableAsset('ALL');
              setTableType('ALL');
              setTableUserId('ALL');
              setDateRange(undefined);
            }}
          >
            Limpar filtros
          </Button>
          <span className="ml-auto text-xs text-muted-foreground">
            {filteredLast30.length} resultado{filteredLast30.length === 1 ? '' : 's'}
          </span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="table-header pb-3 text-left">Usuário</th>
              <th className="table-header pb-3 text-left">Tipo</th>
              <th className="table-header pb-3 text-left">Ativo</th>
              <th className="table-header pb-3 text-left">Valor</th>
              <th className="table-header pb-3 text-left hidden sm:table-cell">Data</th>
            </tr>
          </thead>
          <tbody>
            {filteredLast30.map(m => {
              const isDeposit = m.type === 'DEPOSIT';
              const color = isDeposit ? 'text-success' : 'text-destructive';
              return (
                <tr key={m.id} className="border-b last:border-0">
                  <td className="py-3 font-medium">{m.userName}</td>
                  <td className="py-3">{isDeposit ? 'Depósito' : 'Saque'}</td>
                  <td className="py-3">{m.asset}</td>
                  <td className={cn('py-3 font-mono font-medium', color)}>
                    {isDeposit ? '+' : '-'}{formatCurrency(m.amount, m.asset)}
                  </td>
                  <td className="py-3 text-muted-foreground hidden sm:table-cell">{formatDate(m.createdAt)}</td>
                </tr>
              );
            })}
            {filteredLast30.length === 0 && (
              <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Nenhuma movimentação encontrada</td></tr>
            )}
          </tbody>
          {tableAsset !== 'ALL' && (
            <tfoot>
              <tr className="border-t bg-muted/40">
                <td className="py-3 font-medium" colSpan={3}>Totais (filtrados)</td>
                <td className="py-3 font-mono">
                  <span className="mr-3">Dep: {formatCurrency(rowTotals.dep, tableAsset as Asset)}</span>
                  <span className="mr-3">Saq: {formatCurrency(rowTotals.wd, tableAsset as Asset)}</span>
                  <span>Saldo: {formatCurrency(rowTotals.net, tableAsset as Asset)}</span>
                </td>
                <td className="py-3 hidden sm:table-cell" />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <CommandDialog open={userPickerOpen} onOpenChange={setUserPickerOpen}>
        <CommandInput placeholder="Buscar usuário..." />
        <CommandList>
          <CommandEmpty>Nenhum resultado</CommandEmpty>
          <CommandGroup heading="Usuários">
            <CommandItem onSelect={() => { setTableUserId('ALL'); setUserPickerOpen(false); }}>
              Todos
            </CommandItem>
            {[...new Map(filteredLast30.map(m => [m.userId, m.userName])).entries()].map(([id, name]) => (
              <CommandItem key={id} onSelect={() => { setTableUserId(id); setUserPickerOpen(false); }}>
                {name}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
};

export default MovementsPage;
