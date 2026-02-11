/**
 * Bank operations and validation logic
 */

import type {
  Account,
  NormalAccount,
  SavingsAccount,
  OperationResult,
} from '../types/index';
import { VALIDATION, AccountType } from '../types/index';

/**
 * Create a new Normal Account with welcome bonus
 */
export function createNormalAccount(
  accountNumber: string,
  userName: string
): NormalAccount {
  return {
    accountNumber,
    userName,
    amount: VALIDATION.WELCOME_BONUS, // 10 EUR welcome bonus
    type: AccountType.NORMAL,
    createdAt: new Date(),
  };
}

/**
 * Create a new Savings Account
 */
export function createSavingsAccount(
  accountNumber: string,
  userName: string,
  interestRate: number = 2.0
): SavingsAccount {
  return {
    accountNumber,
    userName,
    amount: 0,
    interestRate,
    type: AccountType.SAVINGS,
    createdAt: new Date(),
  };
}

/**
 * Validate account number format
 */
export function isValidAccountNumber(accountNumber: string): boolean {
  // Format: XXX-XXXXXXX-XX (3 digits, 7 digits, 2 digits)
  const accountNumberRegex = /^\d{3}-\d{7}-\d{2}$/;
  return accountNumberRegex.test(accountNumber);
}

/**
 * Validate withdrawal from account
 */
export function canWithdraw(
  account: Account,
  amount: number
): { allowed: boolean; reason?: string } {
  if (amount <= 0) {
    return { allowed: false, reason: 'Amount must be greater than 0' };
  }

  if (account.type === AccountType.SAVINGS) {
    // Savings account cannot go negative
    if (account.amount - amount < 0) {
      return { allowed: false, reason: 'Savings account cannot have negative balance' };
    }
  } else if (account.type === AccountType.NORMAL) {
    // Normal account has overdraft limit
    if (account.amount - amount < VALIDATION.NORMAL_ACCOUNT_OVERDRAFT_LIMIT) {
      return {
        allowed: false,
        reason: `Withdrawal would exceed overdraft limit of ${VALIDATION.NORMAL_ACCOUNT_OVERDRAFT_LIMIT} EUR`,
      };
    }
  }

  return { allowed: true };
}

/**
 * Validate deposit to account
 */
export function canDeposit(amount: number): { allowed: boolean; reason?: string } {
  if (amount <= 0) {
    return { allowed: false, reason: 'Amount must be greater than 0' };
  }

  return { allowed: true };
}

/**
 * Validate transfer between accounts
 */
export function canTransfer(
  fromAccount: Account,
  _toAccount: Account,
  amount: number
): { allowed: boolean; reason?: string } {
  if (amount <= 0) {
    return { allowed: false, reason: 'Transfer amount must be greater than 0' };
  }

  // Check withdrawal limits (source account rules)
  const withdrawCheck = canWithdraw(fromAccount, amount);
  if (!withdrawCheck.allowed) {
    return withdrawCheck;
  }

  // Check deposit limits (target account rules)
  const depositCheck = canDeposit(amount);
  if (!depositCheck.allowed) {
    return depositCheck;
  }

  return { allowed: true };
}

/**
 * Perform withdrawal operation
 */
export function withdraw(account: Account, amount: number): OperationResult {
  const validation = canWithdraw(account, amount);
  if (!validation.allowed) {
    return {
      success: false,
      message: validation.reason || 'Withdrawal not allowed',
    };
  }

  const updatedAccount: Account = {
    ...account,
    amount: account.amount - amount,
  };

  return {
    success: true,
    message: `Successfully withdrew ${amount} EUR from account ${account.accountNumber}`,
    data: updatedAccount,
  };
}

/**
 * Perform deposit operation
 */
export function deposit(account: Account, amount: number): OperationResult {
  const validation = canDeposit(amount);
  if (!validation.allowed) {
    return {
      success: false,
      message: validation.reason || 'Deposit not allowed',
    };
  }

  const updatedAccount: Account = {
    ...account,
    amount: account.amount + amount,
  };

  return {
    success: true,
    message: `Successfully deposited ${amount} EUR to account ${account.accountNumber}`,
    data: updatedAccount,
  };
}

/**
 * Perform transfer operation
 */
export function transfer(
  fromAccount: Account,
  _toAccount: Account,
  amount: number
): OperationResult {
  const validation = canTransfer(fromAccount, _toAccount, amount);
  if (!validation.allowed) {
    return {
      success: false,
      message: validation.reason || 'Transfer not allowed',
    };
  }

  const updatedFromAccount: Account = {
    ...fromAccount,
    amount: fromAccount.amount - amount,
  };

  const updatedToAccount: Account = {
    ..._toAccount,
    amount: _toAccount.amount + amount,
  };

  return {
    success: true,
    message: `Successfully transferred ${amount} EUR from account ${fromAccount.accountNumber} to ${_toAccount.accountNumber}`,
    data: [updatedFromAccount, updatedToAccount],
  };
}

/**
 * Find account by account number
 */
export function findAccountByNumber(
  accounts: Account[],
  accountNumber: string
): Account | undefined {
  return accounts.find((account) => account.accountNumber === accountNumber);
}

/**
 * Check if account number already exists
 */
export function accountNumberExists(
  accounts: Account[],
  accountNumber: string
): boolean {
  return accounts.some((account) => account.accountNumber === accountNumber);
}
