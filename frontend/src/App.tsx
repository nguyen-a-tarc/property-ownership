import { useState } from 'react';
import WalletConnect from './components/WalletConnect';
import RegisterProperty from './components/RegisterProperty';
import ViewProperty from './components/ViewProperty';
import TransferProperty from './components/TransferProperty';
import FractionalOwnership from './components/FractionalOwnership';
import LeaseManagement from './components/LeaseManagement';

type Tab = 'register' | 'view' | 'transfer' | 'fractional' | 'lease';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('view');

  const tabs = [
    { id: 'view' as Tab, label: 'View Property', icon: '🔍' },
    { id: 'register' as Tab, label: 'Register', icon: '📝' },
    { id: 'transfer' as Tab, label: 'Transfer', icon: '🔄' },
    { id: 'fractional' as Tab, label: 'Fractional', icon: '📊' },
    { id: 'lease' as Tab, label: 'Lease', icon: '🏠' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">🏢</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Property Ownership
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Stellar Smart Contract DApp
                </p>
              </div>
            </div>
            <WalletConnect />
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'text-stellar-purple border-b-2 border-stellar-purple'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-3xl mx-auto">
          {activeTab === 'register' && <RegisterProperty />}
          {activeTab === 'view' && <ViewProperty />}
          {activeTab === 'transfer' && <TransferProperty />}
          {activeTab === 'fractional' && <FractionalOwnership />}
          {activeTab === 'lease' && <LeaseManagement />}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <p>Contract ID: <span className="font-mono text-xs">{import.meta.env.VITE_CONTRACT_ID}</span></p>
              <p className="mt-1">Network: {import.meta.env.VITE_STELLAR_NETWORK}</p>
            </div>
            <div className="flex gap-4">
              <a
                href={`${import.meta.env.VITE_EXPLORER_URL}/contract/${import.meta.env.VITE_CONTRACT_ID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-stellar-purple hover:text-purple-700 font-medium"
              >
                View on Explorer →
              </a>
              <a
                href="https://developers.stellar.org/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-stellar-purple hover:text-purple-700 font-medium"
              >
                Stellar Docs →
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

