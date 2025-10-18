import { useState } from 'react';
import { getContractClient } from '../contract-client';
import { getPublicKey } from '../utils/stellar-wallets';

export default function FractionalOwnership() {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'enable' | 'transfer' | 'balance'>('enable');
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const [enableForm, setEnableForm] = useState({
    propertyId: '',
    totalShares: '',
  });

  const [transferForm, setTransferForm] = useState({
    propertyId: '',
    toAddress: '',
    shares: '',
  });

  const [balanceForm, setBalanceForm] = useState({
    propertyId: '',
    ownerAddress: '',
    balance: '',
  });

  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const publicKey = await getPublicKey();
      if (!publicKey) {
        setResult({ success: false, message: 'Please connect your wallet first' });
        setLoading(false);
        return;
      }

      const client = await getContractClient();

      const tx = await client.enable_fractional_ownership({
        property_id: BigInt(enableForm.propertyId),
        total_shares: BigInt(enableForm.totalShares),
      });

      await tx.signAndSend();
      
      setResult({ 
        success: true, 
        message: `Fractional ownership enabled with ${enableForm.totalShares} shares!` 
      });
      
      setEnableForm({ propertyId: '', totalShares: '' });
    } catch (error: any) {
      console.error('Enable error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to enable fractional ownership' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const publicKey = await getPublicKey();
      if (!publicKey) {
        setResult({ success: false, message: 'Please connect your wallet first' });
        setLoading(false);
        return;
      }

      const client = await getContractClient();

      const tx = await client.transfer_shares({
        property_id: BigInt(transferForm.propertyId),
        from: publicKey,
        to: transferForm.toAddress,
        shares: BigInt(transferForm.shares),
      });

      await tx.signAndSend();
      
      setResult({ 
        success: true, 
        message: `${transferForm.shares} shares transferred successfully!` 
      });
      
      setTransferForm({ propertyId: '', toAddress: '', shares: '' });
    } catch (error: any) {
      console.error('Transfer error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to transfer shares' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const client = await getContractClient();

      const tx = await client.get_shares({
        property_id: BigInt(balanceForm.propertyId),
        owner: balanceForm.ownerAddress,
      });

      const response = await tx.simulate();
      const shares = response.result;
      
      setBalanceForm({ ...balanceForm, balance: shares ? shares.toString() : '0' });
      setResult({ 
        success: true, 
        message: `Balance retrieved successfully!` 
      });
    } catch (error: any) {
      console.error('Balance error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to get share balance' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">Fractional Ownership</h2>
      
      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('enable')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'enable'
              ? 'text-stellar-purple border-b-2 border-stellar-purple'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Enable
        </button>
        <button
          onClick={() => setActiveTab('transfer')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'transfer'
              ? 'text-stellar-purple border-b-2 border-stellar-purple'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Transfer Shares
        </button>
        <button
          onClick={() => setActiveTab('balance')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'balance'
              ? 'text-stellar-purple border-b-2 border-stellar-purple'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Check Balance
        </button>
      </div>

      {/* Enable Tab */}
      {activeTab === 'enable' && (
        <form onSubmit={handleEnable} className="space-y-4">
          <div>
            <label className="label">Property ID</label>
            <input
              type="number"
              className="input-field"
              value={enableForm.propertyId}
              onChange={(e) => setEnableForm({ ...enableForm, propertyId: e.target.value })}
              required
              min="1"
              placeholder="1"
            />
          </div>

          <div>
            <label className="label">Total Shares</label>
            <input
              type="number"
              className="input-field"
              value={enableForm.totalShares}
              onChange={(e) => setEnableForm({ ...enableForm, totalShares: e.target.value })}
              required
              min="1"
              placeholder="1000000"
            />
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              You will receive all shares initially
            </p>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Enabling...' : 'Enable Fractional Ownership'}
          </button>
        </form>
      )}

      {/* Transfer Tab */}
      {activeTab === 'transfer' && (
        <form onSubmit={handleTransfer} className="space-y-4">
          <div>
            <label className="label">Property ID</label>
            <input
              type="number"
              className="input-field"
              value={transferForm.propertyId}
              onChange={(e) => setTransferForm({ ...transferForm, propertyId: e.target.value })}
              required
              min="1"
              placeholder="1"
            />
          </div>

          <div>
            <label className="label">Recipient Address</label>
            <input
              type="text"
              className="input-field"
              value={transferForm.toAddress}
              onChange={(e) => setTransferForm({ ...transferForm, toAddress: e.target.value })}
              required
              placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
            />
          </div>

          <div>
            <label className="label">Number of Shares</label>
            <input
              type="number"
              className="input-field"
              value={transferForm.shares}
              onChange={(e) => setTransferForm({ ...transferForm, shares: e.target.value })}
              required
              min="1"
              placeholder="250000"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Transferring...' : 'Transfer Shares'}
          </button>
        </form>
      )}

      {/* Balance Tab */}
      {activeTab === 'balance' && (
        <form onSubmit={handleCheckBalance} className="space-y-4">
          <div>
            <label className="label">Property ID</label>
            <input
              type="number"
              className="input-field"
              value={balanceForm.propertyId}
              onChange={(e) => setBalanceForm({ ...balanceForm, propertyId: e.target.value })}
              required
              min="1"
              placeholder="1"
            />
          </div>

          <div>
            <label className="label">Owner Address</label>
            <input
              type="text"
              className="input-field"
              value={balanceForm.ownerAddress}
              onChange={(e) => setBalanceForm({ ...balanceForm, ownerAddress: e.target.value })}
              required
              placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
            />
          </div>

          {balanceForm.balance && (
            <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Share Balance</p>
              <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">
                {balanceForm.balance}
              </p>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Checking...' : 'Check Balance'}
          </button>
        </form>
      )}

      {result && (
        <div className={`mt-4 p-4 rounded-lg ${result.success ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'}`}>
          {result.message}
        </div>
      )}
    </div>
  );
}
