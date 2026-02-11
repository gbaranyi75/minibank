/**
 * Account Card Component
 */

import React from 'react';
import type { Account } from '../types/index';
import { AccountType } from '../types/index';
import '../styles/AccountCard.css';

interface AccountCardProps {
  account: Account;
}

export const AccountCard: React.FC<AccountCardProps> = ({ account }) => {
  const isSavings = account.type === AccountType.SAVINGS;

  return (
    <div className="account-card">
      <div className="account-header">
        <h3 className="account-number">{account.accountNumber}</h3>
        <span className={`account-type ${account.type.toLowerCase()}`}>{account.type}</span>
      </div>
      <div className="account-body">
        <div className="account-row">
          <span className="account-label">User Name:</span>
          <span className="account-value">{account.userName}</span>
        </div>
        <div className="account-row">
          <span className="account-label">Balance:</span>
          <span className={`account-value amount ${account.amount < 0 ? 'negative' : ''}`}>
            {account.amount.toFixed(2)} EUR
          </span>
        </div>
        {isSavings && (
          <div className="account-row">
            <span className="account-label">Interest Rate:</span>
            <span className="account-value">
              {(account as any).interestRate.toFixed(2)}%
            </span>
          </div>
        )}
        <div className="account-row account-created">
          <span className="account-label">Created:</span>
          <span className="account-value">{account.createdAt.toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};
