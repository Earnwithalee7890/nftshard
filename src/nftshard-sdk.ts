// NFT Shard — TypeScript SDK
// Interact with the NFT Shard fractionalization protocol on Stacks

import { StacksMainnet, StacksTestnet } from '@stacks/network';
import {
    makeContractCall,
    broadcastTransaction,
    callReadOnlyFunction,
    standardPrincipalCV,
    uintCV,
    stringUtf8CV,
    noneCV,
    someCV,
    AnchorMode,
    PostConditionMode,
    cvToJSON
} from '@stacks/transactions';

export interface NFTShardConfig {
    contractAddress: string;
    contractName: string;
    network: 'mainnet' | 'testnet';
}

export class NFTShardSDK {
    private config: NFTShardConfig;
    private network: StacksMainnet | StacksTestnet;

    constructor(config: NFTShardConfig) {
        this.config = config;
        this.network = config.network === 'mainnet' ? new StacksMainnet() : new StacksTestnet();
    }

    /**
     * Lock an NFT and mint 10,000 SHARD tokens to the caller.
     */
    async fractionalizeNFT(nftId: number, metadataUri: string | null, senderKey: string): Promise<string> {
        const tx = await makeContractCall({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'fractionalize-nft',
            functionArgs: [
                uintCV(nftId),
                metadataUri ? someCV(stringUtf8CV(metadataUri)) : noneCV()
            ],
            senderKey,
            network: this.network,
            anchorMode: AnchorMode.Any,
            postConditionMode: PostConditionMode.Allow,
        });
        const result = await broadcastTransaction(tx, this.network);
        return result.txid;
    }

    /**
     * Burn all 10,000 SHARD tokens to reclaim the locked NFT.
     */
    async redeemNFT(nftId: number, senderKey: string): Promise<string> {
        const tx = await makeContractCall({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'redeem-nft',
            functionArgs: [uintCV(nftId)],
            senderKey,
            network: this.network,
            anchorMode: AnchorMode.Any,
            postConditionMode: PostConditionMode.Allow,
        });
        const result = await broadcastTransaction(tx, this.network);
        return result.txid;
    }

    /**
     * Transfer SHARD tokens to another address.
     */
    async transferShards(amount: number, recipient: string, senderKey: string): Promise<string> {
        const tx = await makeContractCall({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'transfer',
            functionArgs: [
                uintCV(amount),
                standardPrincipalCV(senderKey),
                standardPrincipalCV(recipient),
                noneCV()
            ],
            senderKey,
            network: this.network,
            anchorMode: AnchorMode.Any,
            postConditionMode: PostConditionMode.Allow,
        });
        const result = await broadcastTransaction(tx, this.network);
        return result.txid;
    }

    /**
     * Get a vault's current state (is-locked, owner, shards-total).
     */
    async getVault(nftId: number): Promise<any> {
        const result = await callReadOnlyFunction({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'get-vault',
            functionArgs: [uintCV(nftId)],
            network: this.network,
            senderAddress: this.config.contractAddress,
        });
        return cvToJSON(result);
    }

    /**
     * Get an address's ownership percentage of a given NFT in BPS (10000 = 100%).
     */
    async getOwnershipPercent(nftId: number, address: string): Promise<number> {
        const result = await callReadOnlyFunction({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'get-ownership-percent',
            functionArgs: [uintCV(nftId), standardPrincipalCV(address)],
            network: this.network,
            senderAddress: address,
        });
        const json = cvToJSON(result);
        return parseInt(json.value.value);
    }
}
