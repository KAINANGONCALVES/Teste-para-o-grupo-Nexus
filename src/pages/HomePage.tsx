import React from 'react';
import { useAppState } from '@/context/AppContext';
import { formatCurrency, formatDate } from '@/utils/format';
import { Asset } from '@/types';
import { TrendingUp, TrendingDown, Users, DollarSign, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

const HomePage: React.FC = () => {
  const { users, movements } = useAppState();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const monthMovements = movements.filter(m => new Date(m.createdAt) >= monthStart);
  const totalDeposited = monthMovements.filter(m => m.type === 'DEPOSIT' && m.asset === 'BRL').reduce((s, m) => s + m.amount, 0);
  const totalWithdrawn = monthMovements.filter(m => m.type === 'WITHDRAW' && m.asset === 'BRL').reduce((s, m) => s + m.amount, 0);
  const activeUsers = users.filter(u => u.status === 'ACTIVE').length;
  const totalBRL = users.reduce((s, u) => s + u.balances.BRL, 0);

  const recentMovements = [...movements].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8);

  const assets: Asset[] = ['BRL', 'BTC', 'ETH', 'USDT'];
  const totalBalances = assets.reduce((acc, asset) => {
    acc[asset] = users.reduce((s, u) => s + u.balances[asset], 0);
    return acc;
  }, {} as Record<Asset, number>);

  const stats = [
    { label: 'Depositado (mês)', value: formatCurrency(totalDeposited, 'BRL'), icon: TrendingUp, color: 'text-success' },
    { label: 'Sacado (mês)', value: formatCurrency(totalWithdrawn, 'BRL'), icon: TrendingDown, color: 'text-destructive' },
    { label: 'Usuários ativos', value: String(activeUsers), icon: Users, color: 'text-info' },
    { label: 'Volume BRL', value: formatCurrency(totalBRL, 'BRL'), icon: DollarSign, color: 'text-warning' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(s => (
          <div key={s.label} className="card-dashboard">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <s.icon className={`h-5 w-5 ${s.color}`} />
            </div>
            <p className="stat-value mt-2">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent movements */}
        <div className="card-dashboard lg:col-span-2">
          <h3 className="mb-4 text-base font-semibold">Últimas movimentações</h3>
          <div className="space-y-3">
            {recentMovements.map(m => (
              <div key={m.id} className="flex items-center gap-3 rounded-lg border p-3">
                {m.type === 'DEPOSIT' ? (
                  <ArrowDownCircle className="h-5 w-5 text-success" />
                ) : (
                  <ArrowUpCircle className="h-5 w-5 text-destructive" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{m.userName}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(m.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-mono font-medium ${m.type === 'DEPOSIT' ? 'text-success' : 'text-destructive'}`}>
                    {m.type === 'DEPOSIT' ? '+' : '-'}{formatCurrency(m.amount, m.asset)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Balances */}
        <div className="card-dashboard">
          <h3 className="mb-4 text-base font-semibold">Saldo por ativo</h3>
          <div className="space-y-4">
            {assets.map(asset => (
              <div key={asset} className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm font-medium">{asset}</span>
                <span className="font-mono text-sm font-semibold">{formatCurrency(totalBalances[asset], asset)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
