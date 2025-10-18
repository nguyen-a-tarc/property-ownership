import { useState, useEffect } from 'react';
import { connect, disconnect, getPublicKey } from '../utils/stellar-wallets';

export default function WalletConnect() {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    const key = await getPublicKey();
    setPublicKey(key);
  };

  const handleConnect = async () => {
    setLoading(true);
    try {
      await connect(checkConnection);
    } catch (error) {
      console.error('Connection error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    await disconnect(() => {
      setPublicKey(null);
      return Promise.resolve();
    });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  return (
    <div className="flex items-center gap-4">
      {publicKey ? (
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600">
            <p className="text-sm font-mono">{formatAddress(publicKey)}</p>
          </div>
          <button
            onClick={handleDisconnect}
            className="btn-secondary"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={handleConnect}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? 'Connecting...' : 'Connect Wallet'}
        </button>
      )}
    </div>
  );
}
