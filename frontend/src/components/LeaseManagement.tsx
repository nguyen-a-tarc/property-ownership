import { useState } from 'react';
import { getContractClient, type LeaseInfo } from '../contract-client';
import { getPublicKey } from '../utils/stellar-wallets';

export default function LeaseManagement() {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'view' | 'terminate'>('create');
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const [leaseInfo, setLeaseInfo] = useState<LeaseInfo | null>(null);

  const [createForm, setCreateForm] = useState({
    propertyId: '',
    tenantAddress: '',
    startDate: '',
    endDate: '',
    monthlyRent: '',
    deposit: '',
  });

  const [viewForm, setViewForm] = useState({
    propertyId: '',
  });

  const [terminateForm, setTerminateForm] = useState({
    propertyId: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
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
      
      const startTimestamp = Math.floor(new Date(createForm.startDate).getTime() / 1000);
      const endTimestamp = Math.floor(new Date(createForm.endDate).getTime() / 1000);
      const rentStroops = BigInt(Math.floor(parseFloat(createForm.monthlyRent) * 10_000_000));
      const depositStroops = BigInt(Math.floor(parseFloat(createForm.deposit) * 10_000_000));

      const tx = await client.create_lease({
        property_id: BigInt(createForm.propertyId),
        tenant: createForm.tenantAddress,
        start_date: BigInt(startTimestamp),
        end_date: BigInt(endTimestamp),
        monthly_rent: rentStroops,
        deposit: depositStroops,
      });

      await tx.signAndSend();
      
      setResult({ 
        success: true, 
        message: `Lease created successfully!` 
      });
      
      setCreateForm({
        propertyId: '',
        tenantAddress: '',
        startDate: '',
        endDate: '',
        monthlyRent: '',
        deposit: '',
      });
    } catch (error: any) {
      console.error('Create lease error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to create lease' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setLeaseInfo(null);

    try {
      const client = await getContractClient();

      const tx = await client.get_lease_info({
        property_id: BigInt(viewForm.propertyId),
      });

      const response = await tx.simulate();
      if (response.result) {
        setLeaseInfo(response.result as any);
        setResult({ 
          success: true, 
          message: `Lease info retrieved successfully!` 
        });
      }
    } catch (error: any) {
      console.error('View lease error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to get lease info' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTerminate = async (e: React.FormEvent) => {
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

      const tx = await client.terminate_lease({
        property_id: BigInt(terminateForm.propertyId),
        terminator: publicKey,
      });

      await tx.signAndSend();
      
      setResult({ 
        success: true, 
        message: `Lease terminated successfully!` 
      });
      
      setTerminateForm({ propertyId: '' });
    } catch (error: any) {
      console.error('Terminate lease error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to terminate lease' 
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  const formatAmount = (amount: bigint) => {
    return (Number(amount) / 10_000_000).toLocaleString() + ' XLM';
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">Lease Management</h2>
      
      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'create'
              ? 'text-stellar-purple border-b-2 border-stellar-purple'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Create Lease
        </button>
        <button
          onClick={() => setActiveTab('view')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'view'
              ? 'text-stellar-purple border-b-2 border-stellar-purple'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          View Lease
        </button>
        <button
          onClick={() => setActiveTab('terminate')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'terminate'
              ? 'text-stellar-purple border-b-2 border-stellar-purple'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Terminate Lease
        </button>
      </div>

      {/* Create Tab */}
      {activeTab === 'create' && (
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Property ID</label>
            <input
              type="number"
              className="input-field"
              value={createForm.propertyId}
              onChange={(e) => setCreateForm({ ...createForm, propertyId: e.target.value })}
              required
              min="1"
              placeholder="1"
            />
          </div>

          <div>
            <label className="label">Tenant Address</label>
            <input
              type="text"
              className="input-field"
              value={createForm.tenantAddress}
              onChange={(e) => setCreateForm({ ...createForm, tenantAddress: e.target.value })}
              required
              placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date</label>
              <input
                type="date"
                className="input-field"
                value={createForm.startDate}
                onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="label">End Date</label>
              <input
                type="date"
                className="input-field"
                value={createForm.endDate}
                onChange={(e) => setCreateForm({ ...createForm, endDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Monthly Rent (XLM)</label>
              <input
                type="number"
                step="0.0000001"
                className="input-field"
                value={createForm.monthlyRent}
                onChange={(e) => setCreateForm({ ...createForm, monthlyRent: e.target.value })}
                required
                min="0"
                placeholder="1000"
              />
            </div>

            <div>
              <label className="label">Security Deposit (XLM)</label>
              <input
                type="number"
                step="0.0000001"
                className="input-field"
                value={createForm.deposit}
                onChange={(e) => setCreateForm({ ...createForm, deposit: e.target.value })}
                required
                min="0"
                placeholder="3000"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating...' : 'Create Lease'}
          </button>
        </form>
      )}

      {/* View Tab */}
      {activeTab === 'view' && (
        <>
          <form onSubmit={handleView} className="space-y-4 mb-6">
            <div>
              <label className="label">Property ID</label>
              <input
                type="number"
                className="input-field"
                value={viewForm.propertyId}
                onChange={(e) => setViewForm({ propertyId: e.target.value })}
                required
                min="1"
                placeholder="1"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Loading...' : 'View Lease Info'}
            </button>
          </form>

          {leaseInfo && (
            <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Lease Details</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  leaseInfo.is_active 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200'
                }`}>
                  {leaseInfo.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Tenant</p>
                  <p className="font-mono text-xs break-all">{leaseInfo.tenant}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Monthly Rent</p>
                  <p className="font-medium">{formatAmount(leaseInfo.monthly_rent)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Security Deposit</p>
                  <p className="font-medium">{formatAmount(leaseInfo.deposit)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Start Date</p>
                  <p className="font-medium">{formatDate(leaseInfo.start_date)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">End Date</p>
                  <p className="font-medium">{formatDate(leaseInfo.end_date)}</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Terminate Tab */}
      {activeTab === 'terminate' && (
        <form onSubmit={handleTerminate} className="space-y-4">
          <div>
            <label className="label">Property ID</label>
            <input
              type="number"
              className="input-field"
              value={terminateForm.propertyId}
              onChange={(e) => setTerminateForm({ propertyId: e.target.value })}
              required
              min="1"
              placeholder="1"
            />
          </div>

          <div className="p-4 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              ⚠️ Warning: This action will terminate the lease and cannot be undone. Only the property owner can terminate a lease.
            </p>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full bg-red-600 hover:bg-red-700">
            {loading ? 'Terminating...' : 'Terminate Lease'}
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
