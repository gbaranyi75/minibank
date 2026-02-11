/**
 * Bank Context for global state management
 */

import { createContext, useReducer, type ReactNode } from 'react';
import type { Account, BankState } from '../types/index';
import {
  createNormalAccount,
  createSavingsAccount,
  findAccountByNumber,
  accountNumberExists,
  withdraw as performWithdraw,
  deposit as performDeposit,
  transfer as performTransfer,
} from '../utils/bankOperations';

export interface BankContextType {
  state: BankState;
  createNormalAccount: (accountNumber: string, userName: string) => void;
  createSavingsAccount: (
    accountNumber: string,
    userName: string,
    interestRate?: number
  ) => void;
  withdraw: (accountNumber: string, amount: number) => { success: boolean; message: string };
  deposit: (accountNumber: string, amount: number) => { success: boolean; message: string };
  transfer: (
    fromAccountNumber: string,
    toAccountNumber: string,
    amount: number
  ) => { success: boolean; message: string };
}

export const BankContext = createContext<BankContextType | undefined>(undefined);

type BankAction =
  | { type: 'CREATE_NORMAL_ACCOUNT'; payload: { accountNumber: string; userName: string } }
  | {
      type: 'CREATE_SAVINGS_ACCOUNT';
      payload: { accountNumber: string; userName: string; interestRate?: number };
    }
  | {
      type: 'WITHDRAW';
      payload: { accountNumber: string; amount: number; account: Account };
    }
  | {
      type: 'DEPOSIT';
      payload: { accountNumber: string; amount: number; account: Account };
    }
  | {
      type: 'TRANSFER';
      payload: { fromAccount: Account; toAccount: Account; updatedFromAccount: Account; updatedToAccount: Account };
    };

function bankReducer(state: BankState, action: BankAction): BankState {
  switch (action.type) {
    case 'CREATE_NORMAL_ACCOUNT': {
      const newAccount = createNormalAccount(action.payload.accountNumber, action.payload.userName);
      return {
        ...state,
        accounts: [...state.accounts, newAccount],
      };
    }

    case 'CREATE_SAVINGS_ACCOUNT': {
      const newAccount = createSavingsAccount(
        action.payload.accountNumber,
        action.payload.userName,
        action.payload.interestRate || 2.0
      );
      return {
        ...state,
        accounts: [...state.accounts, newAccount],
      };
    }

    case 'WITHDRAW': {
      return {
        ...state,
        accounts: state.accounts.map((account) =>
          account.accountNumber === action.payload.accountNumber
            ? action.payload.account
            : account
        ),
      };
    }

    case 'DEPOSIT': {
      return {
        ...state,
        accounts: state.accounts.map((account) =>
          account.accountNumber === action.payload.accountNumber
            ? action.payload.account
            : account
        ),
      };
    }

    case 'TRANSFER': {
      return {
        ...state,
        accounts: state.accounts.map((account) => {
          if (account.accountNumber === action.payload.fromAccount.accountNumber) {
            return action.payload.updatedFromAccount;
          }
          if (account.accountNumber === action.payload.toAccount.accountNumber) {
            return action.payload.updatedToAccount;
          }
          return account;
        }),
      };
    }

    default:
      return state;
  }
}

export function BankProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bankReducer, { accounts: [] });

  const createNormalAccountHandler = (accountNumber: string, userName: string) => {
    if (accountNumberExists(state.accounts, accountNumber)) {
      throw new Error(`Account number ${accountNumber} already exists`);
    }
    dispatch({
      type: 'CREATE_NORMAL_ACCOUNT',
      payload: { accountNumber, userName },
    });
  };

  const createSavingsAccountHandler = (
    accountNumber: string,
    userName: string,
    interestRate?: number
  ) => {
    if (accountNumberExists(state.accounts, accountNumber)) {
      throw new Error(`Account number ${accountNumber} already exists`);
    }
    dispatch({
      type: 'CREATE_SAVINGS_ACCOUNT',
      payload: { accountNumber, userName, interestRate },
    });
  };

  const withdrawHandler = (accountNumber: string, amount: number) => {
    const account = findAccountByNumber(state.accounts, accountNumber);
    if (!account) {
      return { success: false, message: `Account ${accountNumber} not found` };
    }

    const result = performWithdraw(account, amount);
    if (result.success && result.data) {
      dispatch({
        type: 'WITHDRAW',
        payload: { accountNumber, amount, account: result.data as Account },
      });
    }

    return { success: result.success, message: result.message };
  };

  const depositHandler = (accountNumber: string, amount: number) => {
    const account = findAccountByNumber(state.accounts, accountNumber);
    if (!account) {
      return { success: false, message: `Account ${accountNumber} not found` };
    }

    const result = performDeposit(account, amount);
    if (result.success && result.data) {
      dispatch({
        type: 'DEPOSIT',
        payload: { accountNumber, amount, account: result.data as Account },
      });
    }

    return { success: result.success, message: result.message };
  };

  const transferHandler = (
    fromAccountNumber: string,
    toAccountNumber: string,
    amount: number
  ) => {
    const fromAccount = findAccountByNumber(state.accounts, fromAccountNumber);
    const toAccount = findAccountByNumber(state.accounts, toAccountNumber);

    if (!fromAccount) {
      return { success: false, message: `Source account ${fromAccountNumber} not found` };
    }
    if (!toAccount) {
      return { success: false, message: `Target account ${toAccountNumber} not found` };
    }

    const result = performTransfer(fromAccount, toAccount, amount);
    if (result.success && Array.isArray(result.data)) {
      const [updatedFromAccount, updatedToAccount] = result.data;
      dispatch({
        type: 'TRANSFER',
        payload: { fromAccount, toAccount, updatedFromAccount, updatedToAccount },
      });
    }

    return { success: result.success, message: result.message };
  };

  const value: BankContextType = {
    state,
    createNormalAccount: createNormalAccountHandler,
    createSavingsAccount: createSavingsAccountHandler,
    withdraw: withdrawHandler,
    deposit: depositHandler,
    transfer: transferHandler,
  };

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}
