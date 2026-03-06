import { User } from '@/types';

export const mockUsers: User[] = [
  { id: '1', name: 'Lucas Oliveira', email: 'lucas@email.com', status: 'ACTIVE', createdAt: '2024-11-01T10:00:00Z', lastActivity: '2025-03-01T14:30:00Z', balances: { BRL: 15000, BTC: 0.05, ETH: 1.2, USDT: 500 } },
  { id: '2', name: 'Ana Santos', email: 'ana@email.com', status: 'ACTIVE', createdAt: '2024-10-15T08:00:00Z', lastActivity: '2025-03-02T09:15:00Z', balances: { BRL: 8500, BTC: 0.02, ETH: 0.5, USDT: 1200 } },
  { id: '3', name: 'Pedro Costa', email: 'pedro@email.com', status: 'PENDING', createdAt: '2025-01-20T12:00:00Z', lastActivity: '2025-02-28T16:45:00Z', balances: { BRL: 3000, BTC: 0, ETH: 0, USDT: 0 } },
  { id: '4', name: 'Maria Silva', email: 'maria@email.com', status: 'ACTIVE', createdAt: '2024-09-05T14:00:00Z', lastActivity: '2025-03-03T11:20:00Z', balances: { BRL: 22000, BTC: 0.1, ETH: 2.5, USDT: 3000 } },
  { id: '5', name: 'João Ferreira', email: 'joao@email.com', status: 'BLOCKED', createdAt: '2024-08-10T09:30:00Z', lastActivity: '2025-01-15T08:00:00Z', balances: { BRL: 500, BTC: 0.001, ETH: 0.01, USDT: 50 } },
  { id: '6', name: 'Carla Mendes', email: 'carla@email.com', status: 'ACTIVE', createdAt: '2024-12-01T16:00:00Z', lastActivity: '2025-03-01T19:00:00Z', balances: { BRL: 45000, BTC: 0.25, ETH: 5, USDT: 8000 } },
  { id: '7', name: 'Rafael Lima', email: 'rafael@email.com', status: 'ACTIVE', createdAt: '2024-11-20T11:00:00Z', lastActivity: '2025-02-27T13:45:00Z', balances: { BRL: 12000, BTC: 0.03, ETH: 0.8, USDT: 2000 } },
  { id: '8', name: 'Fernanda Rocha', email: 'fernanda@email.com', status: 'PENDING', createdAt: '2025-02-01T07:00:00Z', lastActivity: '2025-02-25T10:30:00Z', balances: { BRL: 1000, BTC: 0, ETH: 0, USDT: 100 } },
  { id: '9', name: 'Bruno Almeida', email: 'bruno@email.com', status: 'ACTIVE', createdAt: '2024-07-15T13:00:00Z', lastActivity: '2025-03-02T17:00:00Z', balances: { BRL: 30000, BTC: 0.15, ETH: 3, USDT: 5000 } },
  { id: '10', name: 'Juliana Souza', email: 'juliana@email.com', status: 'ACTIVE', createdAt: '2024-10-01T15:00:00Z', lastActivity: '2025-03-03T08:00:00Z', balances: { BRL: 18000, BTC: 0.08, ETH: 1.5, USDT: 2500 } },
];
