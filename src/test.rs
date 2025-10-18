#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::Address as _, Address, Env, String};

fn create_test_client<'a>(env: &Env) -> (PropertyOwnershipContractClient<'a>, Address) {
    let contract_id = env.register_contract(None, PropertyOwnershipContract);
    let client = PropertyOwnershipContractClient::new(env, &contract_id);
    let admin = Address::generate(env);
    
    (client, admin)
}

#[test]
fn test_initialize() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    
    client.initialize(&admin);
    
    // Verify admin is set
    let stored_admin = client.get_admin();
    assert_eq!(stored_admin, admin);
}

#[test]
fn test_register_property() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    client.initialize(&admin);
    
    let owner = Address::generate(&env);
    let property_id = client.register_property(
        &owner,
        &String::from_str(&env, "123 Main Street, City, State"),
        &String::from_str(&env, "Residential"),
        &150,
        &1_000_000_0000000i128,
        &String::from_str(&env, "QmXYZ123..."),
    );
    
    assert_eq!(property_id, 1);
    
    // Verify property data
    let property = client.get_property(&property_id);
    assert_eq!(property.owner, owner);
    assert_eq!(property.area_sqm, 150);
    assert_eq!(property.valuation, 1_000_000_0000000);
    assert_eq!(property.status, PropertyStatus::Active);
}

#[test]
fn test_transfer_property() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    client.initialize(&admin);
    
    let owner1 = Address::generate(&env);
    let owner2 = Address::generate(&env);
    
    let property_id = client.register_property(
        &owner1,
        &String::from_str(&env, "456 Oak Avenue"),
        &String::from_str(&env, "Commercial"),
        &500,
        &5_000_000_0000000i128,
        &String::from_str(&env, "QmABC456..."),
    );
    
    // Transfer property
    client.transfer_property(
        &property_id,
        &owner1,
        &owner2,
        &5_500_000_0000000i128,
    );
    
    // Verify new owner
    let new_owner = client.get_owner(&property_id);
    assert_eq!(new_owner, owner2);
    
    // Verify price history
    let price_history = client.get_price_history(&property_id);
    assert_eq!(price_history.len(), 2);
}

#[test]
fn test_fractional_ownership() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    client.initialize(&admin);
    
    let owner = Address::generate(&env);
    
    let property_id = client.register_property(
        &owner,
        &String::from_str(&env, "555 Maple Drive"),
        &String::from_str(&env, "Commercial"),
        &1000,
        &10_000_000_0000000i128,
        &String::from_str(&env, "QmJKL555..."),
    );
    
    // Enable fractional ownership
    let total_shares = 1_000_000u128;
    client.enable_fractional_ownership(
        &property_id,
        &total_shares,
    );
    
    // Verify fractional status
    let property = client.get_property(&property_id);
    assert!(property.is_fractional);
    
    // Verify owner has all shares
    let owner_shares = client.get_shares(&property_id, &owner);
    assert_eq!(owner_shares, total_shares);
}

#[test]
fn test_transfer_shares() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    client.initialize(&admin);
    
    let owner = Address::generate(&env);
    let buyer = Address::generate(&env);
    
    let property_id = client.register_property(
        &owner,
        &String::from_str(&env, "777 Cedar Lane"),
        &String::from_str(&env, "Industrial"),
        &2000,
        &20_000_000_0000000i128,
        &String::from_str(&env, "QmMNO777..."),
    );
    
    // Enable fractional ownership
    let total_shares = 1_000_000u128;
    client.enable_fractional_ownership(
        &property_id,
        &total_shares,
    );
    
    // Transfer shares
    let shares_to_transfer = 250_000u128;
    client.transfer_shares(
        &property_id,
        &owner,
        &buyer,
        &shares_to_transfer,
    );
    
    // Verify shares
    let owner_shares = client.get_shares(&property_id, &owner);
    let buyer_shares = client.get_shares(&property_id, &buyer);
    
    assert_eq!(owner_shares, 750_000);
    assert_eq!(buyer_shares, 250_000);
}

#[test]
fn test_create_lease() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    client.initialize(&admin);
    
    let owner = Address::generate(&env);
    let tenant = Address::generate(&env);
    
    let property_id = client.register_property(
        &owner,
        &String::from_str(&env, "999 Willow Way"),
        &String::from_str(&env, "Residential"),
        &180,
        &1_800_000_0000000i128,
        &String::from_str(&env, "QmSTU999..."),
    );
    
    // Create lease
    let start_date = env.ledger().timestamp();
    let end_date = start_date + (365 * 24 * 60 * 60);
    let monthly_rent = 5_000_0000000i128;
    let deposit = 10_000_0000000i128;
    
    client.create_lease(
        &property_id,
        &tenant,
        &start_date,
        &end_date,
        &monthly_rent,
        &deposit,
    );
    
    // Verify lease
    let lease_info = client.get_lease_info(&property_id);
    assert_eq!(lease_info.tenant, tenant);
    assert_eq!(lease_info.monthly_rent, monthly_rent);
    assert!(lease_info.is_active);
    
    // Verify property status
    let property = client.get_property(&property_id);
    assert_eq!(property.status, PropertyStatus::Leased);
}

#[test]
fn test_terminate_lease() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    client.initialize(&admin);
    
    let owner = Address::generate(&env);
    let tenant = Address::generate(&env);
    
    let property_id = client.register_property(
        &owner,
        &String::from_str(&env, "111 Spruce Street"),
        &String::from_str(&env, "Commercial"),
        &800,
        &8_000_000_0000000i128,
        &String::from_str(&env, "QmVWX111..."),
    );
    
    // Create lease
    let start_date = env.ledger().timestamp();
    let end_date = start_date + (180 * 24 * 60 * 60);
    
    client.create_lease(
        &property_id,
        &tenant,
        &start_date,
        &end_date,
        &10_000_0000000i128,
        &20_000_0000000i128,
    );
    
    // Terminate lease
    client.terminate_lease(
        &property_id,
        &owner,
    );
    
    // Verify lease is inactive
    let lease_info = client.get_lease_info(&property_id);
    assert!(!lease_info.is_active);
    
    // Verify property status
    let property = client.get_property(&property_id);
    assert_eq!(property.status, PropertyStatus::Active);
}

#[test]
fn test_get_property_count() {
    let env = Env::default();
    env.mock_all_auths();
    
    let (client, admin) = create_test_client(&env);
    client.initialize(&admin);
    
    let owner = Address::generate(&env);
    
    let initial_count = client.get_property_count();
    assert_eq!(initial_count, 0);
    
    // Register first property
    client.register_property(
        &owner,
        &String::from_str(&env, "Property 1"),
        &String::from_str(&env, "Residential"),
        &100,
        &1_000_000_0000000i128,
        &String::from_str(&env, "Hash1"),
    );
    
    assert_eq!(client.get_property_count(), 1);
    
    // Register second property
    client.register_property(
        &owner,
        &String::from_str(&env, "Property 2"),
        &String::from_str(&env, "Commercial"),
        &200,
        &2_000_000_0000000i128,
        &String::from_str(&env, "Hash2"),
    );
    
    assert_eq!(client.get_property_count(), 2);
}
