
import { Clarinet, Tx, Chain, Account, types } from 'https://deno.land/x/clarinet@v1.0.0/index.ts';

Clarinet.test({
    name: "Ensure that user can fractionalize an NFT",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const wallet1 = accounts.get('wallet_1')!;

        let block = chain.mineBlock([
            Tx.contractCall('nft-shard', 'fractionalize-nft', [
                types.uint(1)
            ], wallet1.address)
        ]);

        block.receipts[0].result.expectOk().expectBool(true);
    },
});
