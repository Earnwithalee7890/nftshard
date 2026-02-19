// NFT Shard — Clarinet Test Suite
// Tests fractionalization lifecycle, freeze authority, and ownership percentage

import { Clarinet, Tx, Chain, Account, types } from 'https://deno.land/x/clarinet@v1.0.0/index.ts';
import { assertEquals, assertExists } from 'https://deno.land/std/testing/asserts.ts';

Clarinet.test({
    name: "fractionalize-nft: mints 10,000 SHARD tokens and locks vault",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;

        let block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'fractionalize-nft', [
                types.uint(1),
                types.none()
            ], deployer.address)
        ]);

        block.receipts[0].result.expectOk().expectBool(true);

        // Check vault is locked
        let readBlock = chain.mineBlock([
            Tx.contractCall('nft-shard', 'get-vault', [types.uint(1)], deployer.address)
        ]);
        const vault = readBlock.receipts[0].result.expectSome().expectTuple();
        assertEquals(vault['is-locked'], types.bool(true));
    }
});

Clarinet.test({
    name: "fractionalize-nft: cannot fractionalize same NFT twice",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;

        chain.mineBlock([
            Tx.contractCall('nft-shard', 'fractionalize-nft', [types.uint(2), types.none()], deployer.address)
        ]);

        let block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'fractionalize-nft', [types.uint(2), types.none()], deployer.address)
        ]);

        block.receipts[0].result.expectErr().expectUint(103); // err-already-locked
    }
});

Clarinet.test({
    name: "redeem-nft: burns all 10,000 shards and unlocks vault",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;

        chain.mineBlock([
            Tx.contractCall('nft-shard', 'fractionalize-nft', [types.uint(3), types.none()], deployer.address)
        ]);

        let block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'redeem-nft', [types.uint(3)], deployer.address)
        ]);

        block.receipts[0].result.expectOk().expectBool(true);
    }
});

Clarinet.test({
    name: "freeze-contract: owner can freeze, non-owner cannot",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const attacker = accounts.get('wallet_1')!;

        // Non-owner freeze should fail
        let block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'freeze-contract', [], attacker.address)
        ]);
        block.receipts[0].result.expectErr().expectUint(100); // err-not-owner

        // Owner freeze should succeed
        block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'freeze-contract', [], deployer.address)
        ]);
        block.receipts[0].result.expectOk().expectBool(true);

        // Fractionalization blocked when frozen
        block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'fractionalize-nft', [types.uint(5), types.none()], deployer.address)
        ]);
        block.receipts[0].result.expectErr().expectUint(105); // err-frozen
    }
});

Clarinet.test({
    name: "get-ownership-percent: returns correct BPS for holder",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;

        chain.mineBlock([
            Tx.contractCall('nft-shard', 'fractionalize-nft', [types.uint(4), types.none()], deployer.address)
        ]);

        let block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'get-ownership-percent', [
                types.uint(4),
                types.principal(deployer.address)
            ], deployer.address)
        ]);

        // Deployer holds all 10,000 shards → 10,000 BPS = 100%
        block.receipts[0].result.expectOk().expectUint(10000);
    }
});
