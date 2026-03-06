import React, { useState, useMemo } from 'react';
import { useAppState } from '@/context/AppContext';
import { formatShortDate, formatDate } from '@/utils/format';
import { UserStatus } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 5;

const UsersPage: React.FC = () => {
  const { users } = useAppState();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<UserStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return users.filter(u => {
      const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || u.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const statusBadge = (status: UserStatus) => {
    const cls = status === 'ACTIVE' ? 'badge-active' : status === 'PENDING' ? 'badge-pending' : 'badge-blocked';
    const label = status === 'ACTIVE' ? 'Ativo' : status === 'PENDING' ? 'Pendente' : 'Bloqueado';
    return <span className={cls}>{label}</span>;
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por nome ou email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={v => { setStatusFilter(v as UserStatus | 'ALL'); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="ACTIVE">Ativo</SelectItem>
            <SelectItem value="PENDING">Pendente</SelectItem>
            <SelectItem value="BLOCKED">Bloqueado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="card-dashboard overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="table-header pb-3 text-left">Nome</th>
              <th className="table-header pb-3 text-left hidden sm:table-cell">Email</th>
              <th className="table-header pb-3 text-left">Status</th>
              <th className="table-header pb-3 text-left hidden md:table-cell">Criado em</th>
              <th className="table-header pb-3 text-left hidden lg:table-cell">Última atividade</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map(u => (
              <tr key={u.id} className="border-b last:border-0">
                <td className="py-3 font-medium">{u.name}</td>
                <td className="py-3 text-muted-foreground hidden sm:table-cell">{u.email}</td>
                <td className="py-3">{statusBadge(u.status)}</td>
                <td className="py-3 text-muted-foreground hidden md:table-cell">{formatShortDate(u.createdAt)}</td>
                <td className="py-3 text-muted-foreground hidden lg:table-cell">{formatDate(u.lastActivity)}</td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Nenhum usuário encontrado</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{filtered.length} usuário(s)</p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" disabled={currentPage <= 1} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">{currentPage} / {totalPages}</span>
          <Button variant="outline" size="icon" disabled={currentPage >= totalPages} onClick={() => setPage(p => p + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
