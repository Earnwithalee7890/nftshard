# NFT Shard 💎

**NFT Shard** is a decentralized protocol for fractionalizing high-value NFTs on Stacks. By locking a SIP-009 NFT into the vault, users can mint fungible SIP-010 "Shard Tokens" representing partial ownership.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Stacks](https://img.shields.io/badge/stacks-2.1-purple.svg)

## How It Works

1.  **Lock**: Deposit your NFT into the smart contract.
2.  **Shard**: Receive 1,000 $SHARD tokens.
3.  **Trade**: Sell or distribute shards on any DEX.
4.  **Redeem**: Burn 1,000 shards to retrieve the original NFT.

## Project Structure

- `contracts/nft-shard.clar`: The vault and tokenization logic.
- `index.html`: A simple UI to interact with the protocol.

## Quick Start
```bash
# Run tests
clarinet test
```

## Contract Interface
- `fractionalize-nft(uint)`: Locks NFT, mints shards.
- `redeem-nft(uint)`: Burns shards, unlocks NFT.

## License
MIT
