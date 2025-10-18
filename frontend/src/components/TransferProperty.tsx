import { useState } from 'react';
import { getContractClient } from '../contract-client';
import { getPublicKey } from '../utils/stellar-wallets';

export default function TransferProperty() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    propertyId: '',
    toAddress: '',
    price: '',
  });
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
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
      
      // Convert price to stroops
      const priceStroops = BigInt(Math.floor(parseFloat(formData.price) * 10_000_000));

      const tx = await client.transfer_property({
        property_id: BigInt(formData.propertyId),
        from: publicKey,
        to: formData.toAddress,
        price: priceStroops,
      });

      await tx.signAndSend();
      
      setResult({ 
        success: true, 
        message: `Property transferred successfully!` 
      });
      
      // Reset form
      setFormData({
        propertyId: '',
        toAddress: '',
        price: '',
      });
    } catch (error: any) {
      console.error('Transfer error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to transfer property' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">Transfer Property</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Property ID</label>
          <input
            type="number"
            className="input-field"
            value={formData.propertyId}
            onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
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
            value={formData.toAddress}
            onChange={(e) => setFormData({ ...formData, toAddress: e.target.value })}
            required
            placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
          />
        </div>

        <div>
          <label className="label">Price (XLM)</label>
          <input
            type="number"
            step="0.0000001"
            className="input-field"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            required
            min="0"
            placeholder="50000"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? 'Transferring...' : 'Transfer Property'}
        </button>
      </form>

      {result && (
        <div className={`mt-4 p-4 rounded-lg ${result.success ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'}`}>
          {result.message}
        </div>
      )}
    </div>
  );
}
