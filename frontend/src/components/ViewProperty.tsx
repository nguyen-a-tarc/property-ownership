import { useState } from 'react';
import { getContractClient, type Property } from '../contract-client';

export default function ViewProperty() {
  const [propertyId, setPropertyId] = useState('');
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setProperty(null);

    try {
      const client = await getContractClient();
      const tx = await client.get_property({
        property_id: BigInt(propertyId),
      });
      
      const response = await tx.simulate();
      // Response.result is Result<Property>, we need to unwrap it
      if (response.result && response.result.unwrap) {
        setProperty(response.result.unwrap());
      } else if (response.result) {
        // If Result type doesn't have unwrap, try direct access
        setProperty(response.result as any);
      }
    } catch (error: any) {
      console.error('Search error:', error);
      setError(error.message || 'Property not found');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Property['status']) => {
    const colors = {
      Active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200',
      Leased: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200',
      ForSale: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200',
      Transferred: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200',
      Inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200',
    };
    
    const statusKey = Object.keys(status)[0] as keyof typeof colors;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[statusKey]}`}>
        {statusKey}
      </span>
    );
  };

  const formatValuation = (valuation: bigint) => {
    return (Number(valuation) / 10_000_000).toLocaleString() + ' XLM';
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">View Property Details</h2>
      
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <input
            type="number"
            className="input-field flex-1"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            placeholder="Enter Property ID"
            required
            min="1"
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-lg">
          {error}
        </div>
      )}

      {property && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Property #{property.id.toString()}</h3>
            {getStatusBadge(property.status)}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Address</p>
              <p className="font-medium">{property.property_address}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Type</p>
              <p className="font-medium">{property.property_type}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Area</p>
              <p className="font-medium">{property.area_sqm.toString()} m²</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Valuation</p>
              <p className="font-medium">{formatValuation(property.valuation)}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Owner</p>
              <p className="font-mono text-xs">{property.owner}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Registration Date</p>
              <p className="font-medium">{formatDate(property.registration_date)}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Fractional Ownership</p>
              <p className="font-medium">{property.is_fractional ? 'Enabled' : 'Disabled'}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Document Hash</p>
              <p className="font-mono text-xs break-all">{property.document_hash}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <a
              href={`${import.meta.env.VITE_EXPLORER_URL}/contract/${import.meta.env.VITE_CONTRACT_ID}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stellar-purple hover:text-purple-700 font-medium"
            >
              View on Stellar Explorer →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
