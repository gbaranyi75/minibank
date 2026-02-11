/**
 * List Accounts Page
 */

import React from 'react';
import { useBank } from '../hooks/useBank';
import { AccountCard } from '../components/AccountCard';
import '../styles/ListAccounts.css';

export const ListAccountsPage: React.FC = () => {
  const { state } = useBank();

  return (
    <div className="list-accounts-page">
      <h1>Accounts</h1>

      {state.accounts.length === 0 ? (
        <div className="empty-state">
          <p>No accounts found. Create one to get started!</p>
        </div>
      ) : (
        <div className="accounts-grid">
          {state.accounts.map((account) => (
            <AccountCard key={account.accountNumber} account={account} />
          ))}
        </div>
      )}
    </div>
  );
};
