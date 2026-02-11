/**
 * Withdraw Page
 */

import React, { useState } from 'react';
import { useBank } from '../hooks/useBank';
import { FormInput } from '../components/FormInput';
import { FormSelect } from '../components/FormSelect';
import { Alert } from '../components/Alert';
import '../styles/DepositWithdraw.css';

export const WithdrawPage: React.FC = () => {
  const { state, withdraw } = useBank();

  const [accountNumber, setAccountNumber] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!accountNumber) {
      newErrors.accountNumber = 'Account is required';
    }

    if (!amount) {
      newErrors.amount = 'Amount is required';
    } else {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        newErrors.amount = 'Amount must be a positive number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      setAlert({ type: 'error', message: 'Please fix the errors above' });
      return;
    }

    const numAmount = parseFloat(amount);
    const result = withdraw(accountNumber, numAmount);

    if (result.success) {
      setAlert({ type: 'success', message: result.message });
      setAccountNumber('');
      setAmount('');
    } else {
      setAlert({ type: 'error', message: result.message });
    }
  };

  const accountOptions = state.accounts.map((acc) => ({
    value: acc.accountNumber,
    label: `${acc.accountNumber} - ${acc.userName}`,
  }));

  return (
    <div className="operation-page">
      <h1>Withdraw</h1>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
          autoClose={true}
          autoCloseDuration={4000}
        />
      )}

      <form className="operation-form" onSubmit={handleSubmit}>
        <FormSelect
          label="Select Account"
          value={accountNumber}
          onChange={setAccountNumber}
          options={accountOptions}
          required={true}
          error={errors.accountNumber}
          disabled={accountOptions.length === 0}
        />

        <FormInput
          label="Amount (EUR)"
          type="number"
          value={amount}
          onChange={setAmount}
          placeholder="e.g., 100.00"
          required={true}
          error={errors.amount}
          disabled={!accountNumber}
        />

        <button type="submit" className="btn-submit" disabled={accountOptions.length === 0}>
          Withdraw
        </button>
      </form>
    </div>
  );
};
