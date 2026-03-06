import React, { createContext, useContext, useState, useCallback } from 'react';
import { User, Movement, Asset, MovementType } from '@/types';
import { mockUsers } from '@/mocks/users';
import { mockMovements } from '@/mocks/movements';

interface AppState {
  users: User[];
  movements: Movement[];
  addMovement: (userId: string, type: MovementType, asset: Asset, amount: number, observation?: string) => { success: boolean; error?: string };
}

const AppContext = createContext<AppState | null>(null);

export const useAppState = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within AppProvider');
  return ctx;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [movements, setMovements] = useState<Movement[]>(mockMovements);

  const addMovement = useCallback((userId: string, type: MovementType, asset: Asset, amount: number, observation?: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return { success: false, error: 'Usuário não encontrado' };

    if (type === 'WITHDRAW' && user.balances[asset] < amount) {
      return { success: false, error: `Saldo insuficiente. Disponível: ${user.balances[asset]} ${asset}` };
    }

    const newMovement: Movement = {
      id: `m${Date.now()}`,
      userId,
      userName: user.name,
      type,
      asset,
      amount,
      observation,
      createdAt: new Date().toISOString(),
    };

    setMovements(prev => [newMovement, ...prev]);
    setUsers(prev => prev.map(u => {
      if (u.id !== userId) return u;
      const delta = type === 'DEPOSIT' ? amount : -amount;
      return {
        ...u,
        lastActivity: new Date().toISOString(),
        balances: { ...u.balances, [asset]: u.balances[asset] + delta },
      };
    }));

    return { success: true };
  }, [users]);

  return (
    <AppContext.Provider value={{ users, movements, addMovement }}>
      {children}
    </AppContext.Provider>
  );
};
