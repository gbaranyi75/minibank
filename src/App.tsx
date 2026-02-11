import { useState } from 'react';
import { BankProvider } from './context/BankContext';
import { Navigation } from './components/Navigation';
import { CreateAccountPage } from './pages/CreateAccountPage';
import { ListAccountsPage } from './pages/ListAccountsPage';
import { TransferPage } from './pages/TransferPage';
import { WithdrawPage } from './pages/WithdrawPage';
import { DepositPage } from './pages/DepositPage';
import './App.css';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<string>('listAccounts');

  console.log('AppContent rendered with page:', currentPage);

  const renderPage = () => {
    switch (currentPage) {
      case 'createAccount':
        return <CreateAccountPage />;
      case 'listAccounts':
        return <ListAccountsPage />;
      case 'transfer':
        return <TransferPage />;
      case 'withdraw':
        return <WithdrawPage />;
      case 'deposit':
        return <DepositPage />;
      default:
        return <ListAccountsPage />;
    }
  };

  return (
    <div className="app-layout">
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <main className="app-main">
        <div className="app-container">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <BankProvider>
      <AppContent />
    </BankProvider>
  );
}

export default App;
