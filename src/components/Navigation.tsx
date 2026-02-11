/**
 * Navigation Component
 */

import React from 'react';
import '../styles/Navigation.css';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentPage, onPageChange }) => {
  const menuItems = [
    { id: 'createAccount', label: 'Create Account' },
    { id: 'listAccounts', label: 'List Accounts' },
    { id: 'transfer', label: 'Transfer' },
    { id: 'withdraw', label: 'Withdraw' },
    { id: 'deposit', label: 'Deposit' },
  ];

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">MiniBank</div>
        <ul className="nav-menu">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => onPageChange(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};
