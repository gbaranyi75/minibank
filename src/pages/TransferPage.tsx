/**
 * Transfer Page
 */

import React, { useState } from 'react';
import { useBank } from '../hooks/useBank';
import { FormInput } from '../components/FormInput';
import { FormSelect } from '../components/FormSelect';
import { Alert } from '../components/Alert';
import '../styles/Transfer.css';

export const TransferPage: React.FC = () => {
  const { state, transfer } = useBank();

  const [fromAccountNumber, setFromAccountNumber] = useState<string>('');
  const [toAccountNumber, setToAccountNumber] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!fromAccountNumber) {
      newErrors.fromAccountNumber = 'Source account is required';
    }

    if (!toAccountNumber) {
      newErrors.toAccountNumber = 'Target account is required';
    }

    if (fromAccountNumber === toAccountNumber && fromAccountNumber) {
      newErrors.toAccountNumber = 'Source and target accounts must be different';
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
    const result = transfer(fromAccountNumber, toAccountNumber, numAmount);

    if (result.success) {
      setAlert({ type: 'success', message: result.message });
      setFromAccountNumber('');
      setToAccountNumber('');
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
    <div className="transfer-page">
      <h1>Transfer Money</h1>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
          autoClose={true}
          autoCloseDuration={4000}
        />
      )}

      <form className="transfer-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h2>From</h2>
          <FormSelect
            label="Source Account"
            value={fromAccountNumber}
            onChange={setFromAccountNumber}
            options={accountOptions}
            required={true}
            error={errors.fromAccountNumber}
            disabled={accountOptions.length === 0}
          />
        </div>

        <div className="form-section">
          <h2>To</h2>
          <FormSelect
            label="Target Account"
            value={toAccountNumber}
            onChange={setToAccountNumber}
            options={accountOptions.filter((opt) => opt.value !== fromAccountNumber)}
            required={true}
            error={errors.toAccountNumber}
            disabled={accountOptions.length < 2 || !fromAccountNumber}
          />
        </div>

        <div className="form-section">
          <FormInput
            label="Amount (EUR)"
            type="number"
            value={amount}
            onChange={setAmount}
            placeholder="e.g., 100.00"
            required={true}
            error={errors.amount}
            disabled={!fromAccountNumber || !toAccountNumber}
          />
        </div>

        <button
          type="submit"
          className="btn-submit"
          disabled={accountOptions.length < 2 || !fromAccountNumber || !toAccountNumber}
        >
          Transfer
        </button>
      </form>
    </div>
  );
};
