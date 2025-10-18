import { useState } from 'react';
import { getContractClient } from '../contract-client';
import { getPublicKey } from '../utils/stellar-wallets';

export default function RegisterProperty() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    propertyAddress: '',
    propertyType: '',
    areaSqm: '',
    valuation: '',
    documentHash: '',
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
      
      // Convert valuation to stroops (1 XLM = 10,000,000 stroops)
      const valuationStroops = BigInt(Math.floor(parseFloat(formData.valuation) * 10_000_000));

      const tx = await client.register_property({
        owner: publicKey,
        property_address: formData.propertyAddress,
        property_type: formData.propertyType,
        area_sqm: BigInt(formData.areaSqm),
        valuation: valuationStroops,
        document_hash: formData.documentHash,
      });

      const { result: propertyId } = await tx.signAndSend();
      
      setResult({ 
        success: true, 
        message: `Property registered successfully! Property ID: ${propertyId}` 
      });
      
      // Reset form
      setFormData({
        propertyAddress: '',
        propertyType: '',
        areaSqm: '',
        valuation: '',
        documentHash: '',
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      setResult({ 
        success: false, 
        message: error.message || 'Failed to register property' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">Register New Property</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Property Address</label>
          <input
            type="text"
            className="input-field"
            value={formData.propertyAddress}
            onChange={(e) => setFormData({ ...formData, propertyAddress: e.target.value })}
            required
            placeholder="123 Main Street, City, Country"
          />
        </div>

        <div>
          <label className="label">Property Type</label>
          <select
            className="input-field"
            value={formData.propertyType}
            onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
            required
          >
            <option value="">Select type</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Industrial">Industrial</option>
            <option value="Land">Land</option>
          </select>
        </div>

        <div>
          <label className="label">Area (Square Meters)</label>
          <input
            type="number"
            className="input-field"
            value={formData.areaSqm}
            onChange={(e) => setFormData({ ...formData, areaSqm: e.target.value })}
            required
            min="1"
            placeholder="150"
          />
        </div>

        <div>
          <label className="label">Valuation (XLM)</label>
          <input
            type="number"
            step="0.0000001"
            className="input-field"
            value={formData.valuation}
            onChange={(e) => setFormData({ ...formData, valuation: e.target.value })}
            required
            min="0"
            placeholder="100000"
          />
        </div>

        <div>
          <label className="label">Document Hash (IPFS/Hash)</label>
          <input
            type="text"
            className="input-field"
            value={formData.documentHash}
            onChange={(e) => setFormData({ ...formData, documentHash: e.target.value })}
            required
            placeholder="QmXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? 'Registering...' : 'Register Property'}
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
