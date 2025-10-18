import { Client } from "./contracts/property-ownership/dist";
import { getPublicKey, signTransaction } from "./utils/stellar-wallets";

export const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID;

let contractClient: Client | null = null;

export async function getContractClient(): Promise<Client> {
  const publicKey = await getPublicKey();
  
  if (!contractClient || contractClient.options.publicKey !== publicKey) {
    contractClient = new Client({
      contractId: CONTRACT_ID,
      networkPassphrase: import.meta.env.VITE_STELLAR_NETWORK_PASSPHRASE,
      rpcUrl: import.meta.env.VITE_STELLAR_RPC_URL,
      publicKey: publicKey || undefined,
      signTransaction: publicKey ? signTransaction : undefined,
    });
  }

  return contractClient;
}

export type { Property, LeaseInfo, PriceRecord, PropertyStatus } from "./contracts/property-ownership/dist";
