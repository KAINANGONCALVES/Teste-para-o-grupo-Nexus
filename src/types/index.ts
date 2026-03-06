export type Asset = 'BRL' | 'BTC' | 'ETH' | 'USDT';

export type MovementType = 'DEPOSIT' | 'WITHDRAW';

export type UserStatus = 'ACTIVE' | 'PENDING' | 'BLOCKED';

export interface User {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  createdAt: string;
  lastActivity: string;
  balances: Record<Asset, number>;
}

export interface Movement {
  id: string;
  userId: string;
  userName: string;
  type: MovementType;
  asset: Asset;
  amount: number;
  observation?: string;
  createdAt: string;
}

export interface ConversionResult {
  from: string;
  to: string;
  amount: number;
  result: number;
  rate: number;
}
