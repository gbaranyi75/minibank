/**
 * Custom hook to use Bank Context
 */

import { useContext } from 'react';
import { BankContext } from '../context/BankContext';
import type { BankContextType } from '../context/BankContext';

export function useBank(): BankContextType {
  const context = useContext(BankContext);
  if (!context) {
    throw new Error('useBank must be used within a BankProvider');
  }
  return context;
}
