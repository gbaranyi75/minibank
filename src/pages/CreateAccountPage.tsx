/**
 * Create Account Page
 */

import React, { useState } from 'react';
import { useBank } from '../hooks/useBank';
import { FormInput } from '../components/FormInput';
import { FormSelect } from '../components/FormSelect';
import { Alert } from '../components/Alert';
import { isValidAccountNumber } from '../utils/bankOperations';
import { AccountType } from '../types/index';
import '../styles/CreateAccount.css';

const AccountTypeValues = AccountType;

export const CreateAccountPage: React.FC = () => {
  const { createNormalAccount, createSavingsAccount, state } = useBank();
  
  const [accountType, setAccountType] = useState<string>('');
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [interestRate, setInterestRate] = useState<string>('2.0');
  
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!accountType) {
      newErrors.accountType = 'Account type is required';
    }

    if (!accountNumber) {
      newErrors.accountNumber = 'Account number is required';
    } else if (!isValidAccountNumber(accountNumber)) {
      newErrors.accountNumber = 'Invalid format. Use XXX-XXXXXXX-XX';
    } else if (state.accounts.some((acc) => acc.accountNumber === accountNumber)) {
      newErrors.accountNumber = 'Account number already exists';
    }

    if (!userName) {
      newErrors.userName = 'User name is required';
    } else if (userName.trim().length < 2) {
      newErrors.userName = 'User name must be at least 2 characters';
    }

    if (accountType === AccountType.SAVINGS && !interestRate) {
      newErrors.interestRate = 'Interest rate is required';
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

    try {
      if (accountType === AccountTypeValues.NORMAL) {
        createNormalAccount(accountNumber, userName);
        setAlert({
          type: 'success',
          message: `Normal account created successfully with 10 EUR welcome bonus!`,
        });
      } else if (accountType === AccountTypeValues.SAVINGS) {
        const rate = parseFloat(interestRate);
        createSavingsAccount(accountNumber, userName, rate);
        setAlert({
          type: 'success',
          message: `Savings account created successfully with ${rate}% interest rate!`,
        });
      }

      // Reset form
      setAccountType('');
      setAccountNumber('');
      setUserName('');
      setInterestRate('2.0');
    } catch (error) {
      setAlert({
        type: 'error',
        message: error instanceof Error ? error.message : 'An error occurred',
      });
    }
  };

  return (
    <div className="create-account-page">
      <h1>Create Account</h1>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
          autoClose={true}
          autoCloseDuration={4000}
        />
      )}

      <form className="create-account-form" onSubmit={handleSubmit}>
        <FormSelect
          label="Account Type"
          value={accountType}
          onChange={setAccountType}
          options={[
            { value: AccountTypeValues.NORMAL, label: 'Normal Account' },
            { value: AccountTypeValues.SAVINGS, label: 'Savings Account' },
          ]}
          required={true}
          error={errors.accountType}
        />

        <FormInput
          label="Account Number"
          type="text"
          value={accountNumber}
          onChange={setAccountNumber}
          placeholder="e.g., 555-1111111-58"
          required={true}
          error={errors.accountNumber}
        />

        <FormInput
          label="User Name"
          type="text"
          value={userName}
          onChange={setUserName}
          placeholder="e.g., John Doe"
          required={true}
          error={errors.userName}
        />

        {accountType === AccountTypeValues.SAVINGS && (
          <FormInput
            label="Interest Rate (%)"
            type="number"
            value={interestRate}
            onChange={setInterestRate}
            placeholder="e.g., 2.0"
            required={true}
            error={errors.interestRate}
          />
        )}

        <button type="submit" className="btn-submit">
          Create Account
        </button>
      </form>
    </div>
  );
};
