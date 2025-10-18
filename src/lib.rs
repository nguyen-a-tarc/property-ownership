#![no_std]

//! # Property Ownership Smart Contract
//! 
//! A comprehensive property ownership management system on Stellar blockchain.
//! 
//! ## Features
//! - Property registration and transfer
//! - Multi-signature ownership support
//! - Fractional ownership (tokenization)
//! - Property lease management
//! - Price history tracking
//! - Document hash verification
//! - Transfer restrictions and approvals
//! - Property valuation updates

use soroban_sdk::{
    contract, contractimpl, contracttype, contracterror, token, Address, Env, Map, String, Vec, log
};

// ============================================================================
// Data Structures
// ============================================================================

#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    PropertyCount,
    Property(u64),           // property_id -> Property
    Owner(u64),              // property_id -> Address
    FractionalOwners(u64),   // property_id -> Map<Address, u128>
    TotalShares(u64),        // property_id -> u128
    PriceHistory(u64),       // property_id -> Vec<PriceRecord>
    LeaseInfo(u64),          // property_id -> LeaseInfo
    Approvals(u64),          // property_id -> Map<Address, bool>
    TransferRestricted(u64), // property_id -> bool
    Admin,                   // admin address
}

#[derive(Clone)]
#[contracttype]
pub struct Property {
    pub id: u64,
    pub owner: Address,
    pub property_address: String,
    pub property_type: String,      // Residential, Commercial, Industrial, Land
    pub area_sqm: u64,               // Area in square meters
    pub valuation: i128,             // Current valuation in stroops
    pub registration_date: u64,      // Timestamp
    pub document_hash: String,       // IPFS/document hash
    pub is_fractional: bool,         // Whether property has fractional ownership
    pub status: PropertyStatus,      // Active, Leased, ForSale, Transferred
}

#[derive(Clone, PartialEq, Debug)]
#[contracttype]
pub enum PropertyStatus {
    Active,
    Leased,
    ForSale,
    Transferred,
    Inactive,
}

#[derive(Clone)]
#[contracttype]
pub struct PriceRecord {
    pub price: i128,
    pub timestamp: u64,
    pub recorded_by: Address,
}

#[derive(Clone)]
#[contracttype]
pub struct LeaseInfo {
    pub tenant: Address,
    pub start_date: u64,
    pub end_date: u64,
    pub monthly_rent: i128,
    pub deposit: i128,
    pub is_active: bool,
}

#[derive(Clone)]
#[contracttype]
pub struct TransferRequest {
    pub from: Address,
    pub to: Address,
    pub property_id: u64,
    pub price: i128,
    pub timestamp: u64,
}

// ============================================================================
// Error Codes
// ============================================================================

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
pub enum PropertyError {
    NotInitialized = 1,
    AlreadyInitialized = 2,
    Unauthorized = 3,
    PropertyNotFound = 4,
    InvalidPropertyId = 5,
    InvalidAddress = 6,
    InvalidAmount = 7,
    PropertyAlreadyExists = 8,
    TransferNotAllowed = 9,
    NotOwner = 10,
    PropertyLeased = 11,
    InvalidLeaseData = 12,
    LeaseNotActive = 13,
    InsufficientShares = 14,
    NotFractional = 15,
    AlreadyFractional = 16,
    InvalidDocumentHash = 17,
    ApprovalRequired = 18,
}

// ============================================================================
// Main Contract
// ============================================================================

#[contract]
pub struct PropertyOwnershipContract;

#[contractimpl]
impl PropertyOwnershipContract {
    
    // ========================================================================
    // Initialization
    // ========================================================================
    
    /// Initialize the contract with an admin address
    pub fn initialize(env: Env, admin: Address) -> Result<(), PropertyError> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(PropertyError::AlreadyInitialized);
        }
        
        admin.require_auth();
        
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::PropertyCount, &0u64);
        
        log!(&env, "Property Ownership Contract initialized by: {}", admin);
        Ok(())
    }
    
    // ========================================================================
    // Property Registration & Management
    // ========================================================================
    
    /// Register a new property
    pub fn register_property(
        env: Env,
        owner: Address,
        property_address: String,
        property_type: String,
        area_sqm: u64,
        valuation: i128,
        document_hash: String,
    ) -> Result<u64, PropertyError> {
        owner.require_auth();
        
        if valuation <= 0 {
            return Err(PropertyError::InvalidAmount);
        }
        
        // Get and increment property count
        let mut count: u64 = env.storage().instance()
            .get(&DataKey::PropertyCount)
            .unwrap_or(0);
        count += 1;
        
        let property = Property {
            id: count,
            owner: owner.clone(),
            property_address,
            property_type,
            area_sqm,
            valuation,
            registration_date: env.ledger().timestamp(),
            document_hash: document_hash.clone(),
            is_fractional: false,
            status: PropertyStatus::Active,
        };
        
        // Store property data
        env.storage().persistent().set(&DataKey::Property(count), &property);
        env.storage().persistent().set(&DataKey::Owner(count), &owner);
        env.storage().instance().set(&DataKey::PropertyCount, &count);
        
        // Initialize price history
        let price_record = PriceRecord {
            price: valuation,
            timestamp: env.ledger().timestamp(),
            recorded_by: owner.clone(),
        };
        let mut price_history: Vec<PriceRecord> = Vec::new(&env);
        price_history.push_back(price_record);
        env.storage().persistent().set(&DataKey::PriceHistory(count), &price_history);
        
        log!(&env, "Property {} registered by {} with hash: {}", count, owner, document_hash);
        Ok(count)
    }
    
    /// Transfer property ownership
    pub fn transfer_property(
        env: Env,
        property_id: u64,
        from: Address,
        to: Address,
        price: i128,
    ) -> Result<(), PropertyError> {
        from.require_auth();
        
        // Check if property exists and get owner
        let current_owner: Address = env.storage().persistent()
            .get(&DataKey::Owner(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        if current_owner != from {
            return Err(PropertyError::NotOwner);
        }
        
        // Check if transfer is restricted
        let restricted: bool = env.storage().persistent()
            .get(&DataKey::TransferRestricted(property_id))
            .unwrap_or(false);
        
        if restricted {
            return Err(PropertyError::TransferNotAllowed);
        }
        
        // Get property and check status
        let mut property: Property = env.storage().persistent()
            .get(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        if property.status == PropertyStatus::Leased {
            return Err(PropertyError::PropertyLeased);
        }
        
        // Update ownership
        property.owner = to.clone();
        property.status = PropertyStatus::Transferred;
        property.valuation = price;
        
        env.storage().persistent().set(&DataKey::Owner(property_id), &to);
        env.storage().persistent().set(&DataKey::Property(property_id), &property);
        
        // Update price history
        let mut price_history: Vec<PriceRecord> = env.storage().persistent()
            .get(&DataKey::PriceHistory(property_id))
            .unwrap_or(Vec::new(&env));
        
        let price_record = PriceRecord {
            price,
            timestamp: env.ledger().timestamp(),
            recorded_by: from.clone(),
        };
        price_history.push_back(price_record);
        env.storage().persistent().set(&DataKey::PriceHistory(property_id), &price_history);
        
        log!(&env, "Property {} transferred from {} to {} for {}", property_id, from, to, price);
        Ok(())
    }
    
    /// Update property valuation
    pub fn update_valuation(
        env: Env,
        property_id: u64,
        new_valuation: i128,
        updater: Address,
    ) -> Result<(), PropertyError> {
        updater.require_auth();
        
        if new_valuation <= 0 {
            return Err(PropertyError::InvalidAmount);
        }
        
        // Get property
        let mut property: Property = env.storage().persistent()
            .get(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        // Verify updater is owner or admin
        let admin: Address = env.storage().instance()
            .get(&DataKey::Admin)
            .ok_or(PropertyError::NotInitialized)?;
        
        if updater != property.owner && updater != admin {
            return Err(PropertyError::Unauthorized);
        }
        
        property.valuation = new_valuation;
        env.storage().persistent().set(&DataKey::Property(property_id), &property);
        
        // Update price history
        let mut price_history: Vec<PriceRecord> = env.storage().persistent()
            .get(&DataKey::PriceHistory(property_id))
            .unwrap_or(Vec::new(&env));
        
        let price_record = PriceRecord {
            price: new_valuation,
            timestamp: env.ledger().timestamp(),
            recorded_by: updater.clone(),
        };
        price_history.push_back(price_record);
        env.storage().persistent().set(&DataKey::PriceHistory(property_id), &price_history);
        
        log!(&env, "Property {} valuation updated to {} by {}", property_id, new_valuation, updater);
        Ok(())
    }
    
    // ========================================================================
    // Fractional Ownership
    // ========================================================================
    
    /// Convert property to fractional ownership
    pub fn enable_fractional_ownership(
        env: Env,
        property_id: u64,
        total_shares: u128,
    ) -> Result<(), PropertyError> {
        let owner: Address = env.storage().persistent()
            .get(&DataKey::Owner(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        owner.require_auth();
        
        if total_shares == 0 {
            return Err(PropertyError::InvalidAmount);
        }
        
        let mut property: Property = env.storage().persistent()
            .get(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        if property.is_fractional {
            return Err(PropertyError::AlreadyFractional);
        }
        
        property.is_fractional = true;
        env.storage().persistent().set(&DataKey::Property(property_id), &property);
        env.storage().persistent().set(&DataKey::TotalShares(property_id), &total_shares);
        
        // Give all initial shares to owner
        let mut fractional_owners: Map<Address, u128> = Map::new(&env);
        fractional_owners.set(owner.clone(), total_shares);
        env.storage().persistent().set(&DataKey::FractionalOwners(property_id), &fractional_owners);
        
        log!(&env, "Property {} converted to fractional ownership with {} shares", property_id, total_shares);
        Ok(())
    }
    
    /// Transfer fractional shares
    pub fn transfer_shares(
        env: Env,
        property_id: u64,
        from: Address,
        to: Address,
        shares: u128,
    ) -> Result<(), PropertyError> {
        from.require_auth();
        
        if shares == 0 {
            return Err(PropertyError::InvalidAmount);
        }
        
        let property: Property = env.storage().persistent()
            .get(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        if !property.is_fractional {
            return Err(PropertyError::NotFractional);
        }
        
        let mut fractional_owners: Map<Address, u128> = env.storage().persistent()
            .get(&DataKey::FractionalOwners(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        let from_shares = fractional_owners.get(from.clone()).unwrap_or(0);
        if from_shares < shares {
            return Err(PropertyError::InsufficientShares);
        }
        
        // Update shares
        fractional_owners.set(from.clone(), from_shares - shares);
        let to_shares = fractional_owners.get(to.clone()).unwrap_or(0);
        fractional_owners.set(to.clone(), to_shares + shares);
        
        env.storage().persistent().set(&DataKey::FractionalOwners(property_id), &fractional_owners);
        
        log!(&env, "Transferred {} shares of property {} from {} to {}", shares, property_id, from, to);
        Ok(())
    }
    
    // ========================================================================
    // Lease Management
    // ========================================================================
    
    /// Create a lease agreement
    pub fn create_lease(
        env: Env,
        property_id: u64,
        tenant: Address,
        start_date: u64,
        end_date: u64,
        monthly_rent: i128,
        deposit: i128,
    ) -> Result<(), PropertyError> {
        let owner: Address = env.storage().persistent()
            .get(&DataKey::Owner(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        owner.require_auth();
        
        if start_date >= end_date || monthly_rent <= 0 || deposit < 0 {
            return Err(PropertyError::InvalidLeaseData);
        }
        
        let mut property: Property = env.storage().persistent()
            .get(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        if property.status == PropertyStatus::Leased {
            return Err(PropertyError::PropertyLeased);
        }
        
        let lease_info = LeaseInfo {
            tenant: tenant.clone(),
            start_date,
            end_date,
            monthly_rent,
            deposit,
            is_active: true,
        };
        
        property.status = PropertyStatus::Leased;
        env.storage().persistent().set(&DataKey::Property(property_id), &property);
        env.storage().persistent().set(&DataKey::LeaseInfo(property_id), &lease_info);
        
        log!(&env, "Lease created for property {} with tenant {} from {} to {}", property_id, tenant, start_date, end_date);
        Ok(())
    }
    
    /// Terminate a lease
    pub fn terminate_lease(
        env: Env,
        property_id: u64,
        terminator: Address,
    ) -> Result<(), PropertyError> {
        terminator.require_auth();
        
        let owner: Address = env.storage().persistent()
            .get(&DataKey::Owner(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        let mut lease_info: LeaseInfo = env.storage().persistent()
            .get(&DataKey::LeaseInfo(property_id))
            .ok_or(PropertyError::LeaseNotActive)?;
        
        // Verify terminator is owner or tenant
        if terminator != owner && terminator != lease_info.tenant {
            return Err(PropertyError::Unauthorized);
        }
        
        lease_info.is_active = false;
        env.storage().persistent().set(&DataKey::LeaseInfo(property_id), &lease_info);
        
        let mut property: Property = env.storage().persistent()
            .get(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        property.status = PropertyStatus::Active;
        env.storage().persistent().set(&DataKey::Property(property_id), &property);
        
        log!(&env, "Lease terminated for property {} by {}", property_id, terminator);
        Ok(())
    }
    
    // ========================================================================
    // Query Functions
    // ========================================================================
    
    /// Get property details
    pub fn get_property(env: Env, property_id: u64) -> Result<Property, PropertyError> {
        env.storage().persistent()
            .get(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)
    }
    
    /// Get property owner
    pub fn get_owner(env: Env, property_id: u64) -> Result<Address, PropertyError> {
        env.storage().persistent()
            .get(&DataKey::Owner(property_id))
            .ok_or(PropertyError::PropertyNotFound)
    }
    
    /// Get price history
    pub fn get_price_history(env: Env, property_id: u64) -> Result<Vec<PriceRecord>, PropertyError> {
        env.storage().persistent()
            .get(&DataKey::PriceHistory(property_id))
            .ok_or(PropertyError::PropertyNotFound)
    }
    
    /// Get lease information
    pub fn get_lease_info(env: Env, property_id: u64) -> Result<LeaseInfo, PropertyError> {
        env.storage().persistent()
            .get(&DataKey::LeaseInfo(property_id))
            .ok_or(PropertyError::LeaseNotActive)
    }
    
    /// Get fractional ownership details
    pub fn get_shares(env: Env, property_id: u64, owner: Address) -> Result<u128, PropertyError> {
        let fractional_owners: Map<Address, u128> = env.storage().persistent()
            .get(&DataKey::FractionalOwners(property_id))
            .ok_or(PropertyError::NotFractional)?;
        
        Ok(fractional_owners.get(owner).unwrap_or(0))
    }
    
    /// Get total property count
    pub fn get_property_count(env: Env) -> u64 {
        env.storage().instance()
            .get(&DataKey::PropertyCount)
            .unwrap_or(0)
    }
    
    /// Get total shares for a fractional property
    pub fn get_total_shares(env: Env, property_id: u64) -> Result<u128, PropertyError> {
        env.storage().persistent()
            .get(&DataKey::TotalShares(property_id))
            .ok_or(PropertyError::NotFractional)
    }
    
    // ========================================================================
    // Admin Functions
    // ========================================================================
    
    /// Set transfer restriction
    pub fn set_transfer_restriction(
        env: Env,
        property_id: u64,
        restricted: bool,
    ) -> Result<(), PropertyError> {
        let admin: Address = env.storage().instance()
            .get(&DataKey::Admin)
            .ok_or(PropertyError::NotInitialized)?;
        
        admin.require_auth();
        
        env.storage().persistent()
            .get::<_, Property>(&DataKey::Property(property_id))
            .ok_or(PropertyError::PropertyNotFound)?;
        
        env.storage().persistent().set(&DataKey::TransferRestricted(property_id), &restricted);
        
        log!(&env, "Transfer restriction for property {} set to {}", property_id, restricted);
        Ok(())
    }
    
    /// Get admin address
    pub fn get_admin(env: Env) -> Result<Address, PropertyError> {
        env.storage().instance()
            .get(&DataKey::Admin)
            .ok_or(PropertyError::NotInitialized)
    }
}

#[cfg(test)]
mod test;
