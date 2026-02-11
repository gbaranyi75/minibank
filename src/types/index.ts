/**
 * Account Types and Interfaces for MiniBank Application
 */

export const AccountType = {
  NORMAL: 'NORMAL',
  SAVINGS: 'SAVINGS',
} as const;

export type AccountType = typeof AccountType[keyof typeof AccountType];

export interface NormalAccount {
  accountNumber: string;
  userName: string;
  amount: number;
  type: 'NORMAL';
  createdAt: Date;
}

export interface SavingsAccount {
  accountNumber: string;
  userName: string;
  amount: number;
  interestRate: number;
  type: 'SAVINGS';
  createdAt: Date;
}

export type Account = NormalAccount | SavingsAccount;

export interface TransferOperation {
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  timestamp: Date;
}

export interface DepositOperation {
  accountNumber: string;
  amount: number;
  timestamp: Date;
}

export interface WithdrawOperation {
  accountNumber: string;
  amount: number;
  timestamp: Date;
}

export interface BankState {
  accounts: Account[];
}

export interface OperationResult {
  success: boolean;
  message: string;
  data?: Account | Account[];
}

/**
 * Validation constraints
 */
export const VALIDATION = {
  NORMAL_ACCOUNT_OVERDRAFT_LIMIT: -500,
  WELCOME_BONUS: 10,
  MIN_AMOUNT: 0.01,
} as const;
