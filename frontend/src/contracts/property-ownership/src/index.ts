import { Buffer } from "buffer";
import { Address } from '@stellar/stellar-sdk';
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from '@stellar/stellar-sdk/contract';
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Typepoint,
  Duration,
} from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk'
export * as contract from '@stellar/stellar-sdk/contract'
export * as rpc from '@stellar/stellar-sdk/rpc'

if (typeof window !== 'undefined') {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CDVDKHJTXW5ZYRHXVZCER6UC7MQNEAUAXVDHETAOQUP5QD6LF2IKD3H7",
  }
} as const

export type DataKey = {tag: "PropertyCount", values: void} | {tag: "Property", values: readonly [u64]} | {tag: "Owner", values: readonly [u64]} | {tag: "FractionalOwners", values: readonly [u64]} | {tag: "TotalShares", values: readonly [u64]} | {tag: "PriceHistory", values: readonly [u64]} | {tag: "LeaseInfo", values: readonly [u64]} | {tag: "Approvals", values: readonly [u64]} | {tag: "TransferRestricted", values: readonly [u64]} | {tag: "Admin", values: void};


export interface Property {
  area_sqm: u64;
  document_hash: string;
  id: u64;
  is_fractional: boolean;
  owner: string;
  property_address: string;
  property_type: string;
  registration_date: u64;
  status: PropertyStatus;
  valuation: i128;
}

export type PropertyStatus = {tag: "Active", values: void} | {tag: "Leased", values: void} | {tag: "ForSale", values: void} | {tag: "Transferred", values: void} | {tag: "Inactive", values: void};


export interface PriceRecord {
  price: i128;
  recorded_by: string;
  timestamp: u64;
}


export interface LeaseInfo {
  deposit: i128;
  end_date: u64;
  is_active: boolean;
  monthly_rent: i128;
  start_date: u64;
  tenant: string;
}


export interface TransferRequest {
  from: string;
  price: i128;
  property_id: u64;
  timestamp: u64;
  to: string;
}

export const PropertyError = {
  1: {message:"NotInitialized"},
  2: {message:"AlreadyInitialized"},
  3: {message:"Unauthorized"},
  4: {message:"PropertyNotFound"},
  5: {message:"InvalidPropertyId"},
  6: {message:"InvalidAddress"},
  7: {message:"InvalidAmount"},
  8: {message:"PropertyAlreadyExists"},
  9: {message:"TransferNotAllowed"},
  10: {message:"NotOwner"},
  11: {message:"PropertyLeased"},
  12: {message:"InvalidLeaseData"},
  13: {message:"LeaseNotActive"},
  14: {message:"InsufficientShares"},
  15: {message:"NotFractional"},
  16: {message:"AlreadyFractional"},
  17: {message:"InvalidDocumentHash"},
  18: {message:"ApprovalRequired"}
}

export interface Client {
  /**
   * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Initialize the contract with an admin address
   */
  initialize: ({admin}: {admin: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a register_property transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Register a new property
   */
  register_property: ({owner, property_address, property_type, area_sqm, valuation, document_hash}: {owner: string, property_address: string, property_type: string, area_sqm: u64, valuation: i128, document_hash: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a transfer_property transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Transfer property ownership
   */
  transfer_property: ({property_id, from, to, price}: {property_id: u64, from: string, to: string, price: i128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a update_valuation transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Update property valuation
   */
  update_valuation: ({property_id, new_valuation, updater}: {property_id: u64, new_valuation: i128, updater: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a enable_fractional_ownership transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Convert property to fractional ownership
   */
  enable_fractional_ownership: ({property_id, total_shares}: {property_id: u64, total_shares: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a transfer_shares transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Transfer fractional shares
   */
  transfer_shares: ({property_id, from, to, shares}: {property_id: u64, from: string, to: string, shares: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a create_lease transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Create a lease agreement
   */
  create_lease: ({property_id, tenant, start_date, end_date, monthly_rent, deposit}: {property_id: u64, tenant: string, start_date: u64, end_date: u64, monthly_rent: i128, deposit: i128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a terminate_lease transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Terminate a lease
   */
  terminate_lease: ({property_id, terminator}: {property_id: u64, terminator: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_property transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get property details
   */
  get_property: ({property_id}: {property_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<Property>>>

  /**
   * Construct and simulate a get_owner transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get property owner
   */
  get_owner: ({property_id}: {property_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a get_price_history transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get price history
   */
  get_price_history: ({property_id}: {property_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<Array<PriceRecord>>>>

  /**
   * Construct and simulate a get_lease_info transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get lease information
   */
  get_lease_info: ({property_id}: {property_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<LeaseInfo>>>

  /**
   * Construct and simulate a get_shares transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get fractional ownership details
   */
  get_shares: ({property_id, owner}: {property_id: u64, owner: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<u128>>>

  /**
   * Construct and simulate a get_property_count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get total property count
   */
  get_property_count: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a get_total_shares transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get total shares for a fractional property
   */
  get_total_shares: ({property_id}: {property_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<u128>>>

  /**
   * Construct and simulate a set_transfer_restriction transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Set transfer restriction
   */
  set_transfer_restriction: ({property_id, restricted}: {property_id: u64, restricted: boolean}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get admin address
   */
  get_admin: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Result<string>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAACgAAAAAAAAAAAAAADVByb3BlcnR5Q291bnQAAAAAAAABAAAAAAAAAAhQcm9wZXJ0eQAAAAEAAAAGAAAAAQAAAAAAAAAFT3duZXIAAAAAAAABAAAABgAAAAEAAAAAAAAAEEZyYWN0aW9uYWxPd25lcnMAAAABAAAABgAAAAEAAAAAAAAAC1RvdGFsU2hhcmVzAAAAAAEAAAAGAAAAAQAAAAAAAAAMUHJpY2VIaXN0b3J5AAAAAQAAAAYAAAABAAAAAAAAAAlMZWFzZUluZm8AAAAAAAABAAAABgAAAAEAAAAAAAAACUFwcHJvdmFscwAAAAAAAAEAAAAGAAAAAQAAAAAAAAASVHJhbnNmZXJSZXN0cmljdGVkAAAAAAABAAAABgAAAAAAAAAAAAAABUFkbWluAAAA",
        "AAAAAQAAAAAAAAAAAAAACFByb3BlcnR5AAAACgAAAAAAAAAIYXJlYV9zcW0AAAAGAAAAAAAAAA1kb2N1bWVudF9oYXNoAAAAAAAAEAAAAAAAAAACaWQAAAAAAAYAAAAAAAAADWlzX2ZyYWN0aW9uYWwAAAAAAAABAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAEHByb3BlcnR5X2FkZHJlc3MAAAAQAAAAAAAAAA1wcm9wZXJ0eV90eXBlAAAAAAAAEAAAAAAAAAARcmVnaXN0cmF0aW9uX2RhdGUAAAAAAAAGAAAAAAAAAAZzdGF0dXMAAAAAB9AAAAAOUHJvcGVydHlTdGF0dXMAAAAAAAAAAAAJdmFsdWF0aW9uAAAAAAAACw==",
        "AAAAAgAAAAAAAAAAAAAADlByb3BlcnR5U3RhdHVzAAAAAAAFAAAAAAAAAAAAAAAGQWN0aXZlAAAAAAAAAAAAAAAAAAZMZWFzZWQAAAAAAAAAAAAAAAAAB0ZvclNhbGUAAAAAAAAAAAAAAAALVHJhbnNmZXJyZWQAAAAAAAAAAAAAAAAISW5hY3RpdmU=",
        "AAAAAQAAAAAAAAAAAAAAC1ByaWNlUmVjb3JkAAAAAAMAAAAAAAAABXByaWNlAAAAAAAACwAAAAAAAAALcmVjb3JkZWRfYnkAAAAAEwAAAAAAAAAJdGltZXN0YW1wAAAAAAAABg==",
        "AAAAAQAAAAAAAAAAAAAACUxlYXNlSW5mbwAAAAAAAAYAAAAAAAAAB2RlcG9zaXQAAAAACwAAAAAAAAAIZW5kX2RhdGUAAAAGAAAAAAAAAAlpc19hY3RpdmUAAAAAAAABAAAAAAAAAAxtb250aGx5X3JlbnQAAAALAAAAAAAAAApzdGFydF9kYXRlAAAAAAAGAAAAAAAAAAZ0ZW5hbnQAAAAAABM=",
        "AAAAAQAAAAAAAAAAAAAAD1RyYW5zZmVyUmVxdWVzdAAAAAAFAAAAAAAAAARmcm9tAAAAEwAAAAAAAAAFcHJpY2UAAAAAAAALAAAAAAAAAAtwcm9wZXJ0eV9pZAAAAAAGAAAAAAAAAAl0aW1lc3RhbXAAAAAAAAAGAAAAAAAAAAJ0bwAAAAAAEw==",
        "AAAABAAAAAAAAAAAAAAADVByb3BlcnR5RXJyb3IAAAAAAAASAAAAAAAAAA5Ob3RJbml0aWFsaXplZAAAAAAAAQAAAAAAAAASQWxyZWFkeUluaXRpYWxpemVkAAAAAAACAAAAAAAAAAxVbmF1dGhvcml6ZWQAAAADAAAAAAAAABBQcm9wZXJ0eU5vdEZvdW5kAAAABAAAAAAAAAARSW52YWxpZFByb3BlcnR5SWQAAAAAAAAFAAAAAAAAAA5JbnZhbGlkQWRkcmVzcwAAAAAABgAAAAAAAAANSW52YWxpZEFtb3VudAAAAAAAAAcAAAAAAAAAFVByb3BlcnR5QWxyZWFkeUV4aXN0cwAAAAAAAAgAAAAAAAAAElRyYW5zZmVyTm90QWxsb3dlZAAAAAAACQAAAAAAAAAITm90T3duZXIAAAAKAAAAAAAAAA5Qcm9wZXJ0eUxlYXNlZAAAAAAACwAAAAAAAAAQSW52YWxpZExlYXNlRGF0YQAAAAwAAAAAAAAADkxlYXNlTm90QWN0aXZlAAAAAAANAAAAAAAAABJJbnN1ZmZpY2llbnRTaGFyZXMAAAAAAA4AAAAAAAAADU5vdEZyYWN0aW9uYWwAAAAAAAAPAAAAAAAAABFBbHJlYWR5RnJhY3Rpb25hbAAAAAAAABAAAAAAAAAAE0ludmFsaWREb2N1bWVudEhhc2gAAAAAEQAAAAAAAAAQQXBwcm92YWxSZXF1aXJlZAAAABI=",
        "AAAAAAAAAC1Jbml0aWFsaXplIHRoZSBjb250cmFjdCB3aXRoIGFuIGFkbWluIGFkZHJlc3MAAAAAAAAKaW5pdGlhbGl6ZQAAAAAAAQAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAQAAA+kAAAPtAAAAAAAAB9AAAAANUHJvcGVydHlFcnJvcgAAAA==",
        "AAAAAAAAABdSZWdpc3RlciBhIG5ldyBwcm9wZXJ0eQAAAAARcmVnaXN0ZXJfcHJvcGVydHkAAAAAAAAGAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAEHByb3BlcnR5X2FkZHJlc3MAAAAQAAAAAAAAAA1wcm9wZXJ0eV90eXBlAAAAAAAAEAAAAAAAAAAIYXJlYV9zcW0AAAAGAAAAAAAAAAl2YWx1YXRpb24AAAAAAAALAAAAAAAAAA1kb2N1bWVudF9oYXNoAAAAAAAAEAAAAAEAAAPpAAAABgAAB9AAAAANUHJvcGVydHlFcnJvcgAAAA==",
        "AAAAAAAAABtUcmFuc2ZlciBwcm9wZXJ0eSBvd25lcnNoaXAAAAAAEXRyYW5zZmVyX3Byb3BlcnR5AAAAAAAABAAAAAAAAAALcHJvcGVydHlfaWQAAAAABgAAAAAAAAAEZnJvbQAAABMAAAAAAAAAAnRvAAAAAAATAAAAAAAAAAVwcmljZQAAAAAAAAsAAAABAAAD6QAAA+0AAAAAAAAH0AAAAA1Qcm9wZXJ0eUVycm9yAAAA",
        "AAAAAAAAABlVcGRhdGUgcHJvcGVydHkgdmFsdWF0aW9uAAAAAAAAEHVwZGF0ZV92YWx1YXRpb24AAAADAAAAAAAAAAtwcm9wZXJ0eV9pZAAAAAAGAAAAAAAAAA1uZXdfdmFsdWF0aW9uAAAAAAAACwAAAAAAAAAHdXBkYXRlcgAAAAATAAAAAQAAA+kAAAPtAAAAAAAAB9AAAAANUHJvcGVydHlFcnJvcgAAAA==",
        "AAAAAAAAAChDb252ZXJ0IHByb3BlcnR5IHRvIGZyYWN0aW9uYWwgb3duZXJzaGlwAAAAG2VuYWJsZV9mcmFjdGlvbmFsX293bmVyc2hpcAAAAAACAAAAAAAAAAtwcm9wZXJ0eV9pZAAAAAAGAAAAAAAAAAx0b3RhbF9zaGFyZXMAAAAKAAAAAQAAA+kAAAPtAAAAAAAAB9AAAAANUHJvcGVydHlFcnJvcgAAAA==",
        "AAAAAAAAABpUcmFuc2ZlciBmcmFjdGlvbmFsIHNoYXJlcwAAAAAAD3RyYW5zZmVyX3NoYXJlcwAAAAAEAAAAAAAAAAtwcm9wZXJ0eV9pZAAAAAAGAAAAAAAAAARmcm9tAAAAEwAAAAAAAAACdG8AAAAAABMAAAAAAAAABnNoYXJlcwAAAAAACgAAAAEAAAPpAAAD7QAAAAAAAAfQAAAADVByb3BlcnR5RXJyb3IAAAA=",
        "AAAAAAAAABhDcmVhdGUgYSBsZWFzZSBhZ3JlZW1lbnQAAAAMY3JlYXRlX2xlYXNlAAAABgAAAAAAAAALcHJvcGVydHlfaWQAAAAABgAAAAAAAAAGdGVuYW50AAAAAAATAAAAAAAAAApzdGFydF9kYXRlAAAAAAAGAAAAAAAAAAhlbmRfZGF0ZQAAAAYAAAAAAAAADG1vbnRobHlfcmVudAAAAAsAAAAAAAAAB2RlcG9zaXQAAAAACwAAAAEAAAPpAAAD7QAAAAAAAAfQAAAADVByb3BlcnR5RXJyb3IAAAA=",
        "AAAAAAAAABFUZXJtaW5hdGUgYSBsZWFzZQAAAAAAAA90ZXJtaW5hdGVfbGVhc2UAAAAAAgAAAAAAAAALcHJvcGVydHlfaWQAAAAABgAAAAAAAAAKdGVybWluYXRvcgAAAAAAEwAAAAEAAAPpAAAD7QAAAAAAAAfQAAAADVByb3BlcnR5RXJyb3IAAAA=",
        "AAAAAAAAABRHZXQgcHJvcGVydHkgZGV0YWlscwAAAAxnZXRfcHJvcGVydHkAAAABAAAAAAAAAAtwcm9wZXJ0eV9pZAAAAAAGAAAAAQAAA+kAAAfQAAAACFByb3BlcnR5AAAH0AAAAA1Qcm9wZXJ0eUVycm9yAAAA",
        "AAAAAAAAABJHZXQgcHJvcGVydHkgb3duZXIAAAAAAAlnZXRfb3duZXIAAAAAAAABAAAAAAAAAAtwcm9wZXJ0eV9pZAAAAAAGAAAAAQAAA+kAAAATAAAH0AAAAA1Qcm9wZXJ0eUVycm9yAAAA",
        "AAAAAAAAABFHZXQgcHJpY2UgaGlzdG9yeQAAAAAAABFnZXRfcHJpY2VfaGlzdG9yeQAAAAAAAAEAAAAAAAAAC3Byb3BlcnR5X2lkAAAAAAYAAAABAAAD6QAAA+oAAAfQAAAAC1ByaWNlUmVjb3JkAAAAB9AAAAANUHJvcGVydHlFcnJvcgAAAA==",
        "AAAAAAAAABVHZXQgbGVhc2UgaW5mb3JtYXRpb24AAAAAAAAOZ2V0X2xlYXNlX2luZm8AAAAAAAEAAAAAAAAAC3Byb3BlcnR5X2lkAAAAAAYAAAABAAAD6QAAB9AAAAAJTGVhc2VJbmZvAAAAAAAH0AAAAA1Qcm9wZXJ0eUVycm9yAAAA",
        "AAAAAAAAACBHZXQgZnJhY3Rpb25hbCBvd25lcnNoaXAgZGV0YWlscwAAAApnZXRfc2hhcmVzAAAAAAACAAAAAAAAAAtwcm9wZXJ0eV9pZAAAAAAGAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAD6QAAAAoAAAfQAAAADVByb3BlcnR5RXJyb3IAAAA=",
        "AAAAAAAAABhHZXQgdG90YWwgcHJvcGVydHkgY291bnQAAAASZ2V0X3Byb3BlcnR5X2NvdW50AAAAAAAAAAAAAQAAAAY=",
        "AAAAAAAAACpHZXQgdG90YWwgc2hhcmVzIGZvciBhIGZyYWN0aW9uYWwgcHJvcGVydHkAAAAAABBnZXRfdG90YWxfc2hhcmVzAAAAAQAAAAAAAAALcHJvcGVydHlfaWQAAAAABgAAAAEAAAPpAAAACgAAB9AAAAANUHJvcGVydHlFcnJvcgAAAA==",
        "AAAAAAAAABhTZXQgdHJhbnNmZXIgcmVzdHJpY3Rpb24AAAAYc2V0X3RyYW5zZmVyX3Jlc3RyaWN0aW9uAAAAAgAAAAAAAAALcHJvcGVydHlfaWQAAAAABgAAAAAAAAAKcmVzdHJpY3RlZAAAAAAAAQAAAAEAAAPpAAAD7QAAAAAAAAfQAAAADVByb3BlcnR5RXJyb3IAAAA=",
        "AAAAAAAAABFHZXQgYWRtaW4gYWRkcmVzcwAAAAAAAAlnZXRfYWRtaW4AAAAAAAAAAAAAAQAAA+kAAAATAAAH0AAAAA1Qcm9wZXJ0eUVycm9yAAAA" ]),
      options
    )
  }
  public readonly fromJSON = {
    initialize: this.txFromJSON<Result<void>>,
        register_property: this.txFromJSON<Result<u64>>,
        transfer_property: this.txFromJSON<Result<void>>,
        update_valuation: this.txFromJSON<Result<void>>,
        enable_fractional_ownership: this.txFromJSON<Result<void>>,
        transfer_shares: this.txFromJSON<Result<void>>,
        create_lease: this.txFromJSON<Result<void>>,
        terminate_lease: this.txFromJSON<Result<void>>,
        get_property: this.txFromJSON<Result<Property>>,
        get_owner: this.txFromJSON<Result<string>>,
        get_price_history: this.txFromJSON<Result<Array<PriceRecord>>>,
        get_lease_info: this.txFromJSON<Result<LeaseInfo>>,
        get_shares: this.txFromJSON<Result<u128>>,
        get_property_count: this.txFromJSON<u64>,
        get_total_shares: this.txFromJSON<Result<u128>>,
        set_transfer_restriction: this.txFromJSON<Result<void>>,
        get_admin: this.txFromJSON<Result<string>>
  }
}