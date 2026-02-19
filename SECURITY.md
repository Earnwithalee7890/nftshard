# Security Policy — NFT Shard Protocol

## Supported Versions

| Version | Supported |
|---------|-----------|
| 2.x     | ✅ Active support |
| 1.x     | ⚠️ Security fixes only |

## Reporting a Vulnerability

If you discover a security vulnerability in the NFT Shard contract, **do NOT open a public GitHub issue**. Instead, please contact us privately:

- **Email**: security@nftshard.stacks.co
- **Response SLA**: 48 hours for acknowledgment, 7 days for triage

## Known Security Considerations

### Reentrancy
Clarity is designed to be **reentrancy-safe** by default. All state changes occur before external calls, and the runtime prevents recursive calls from modifying contract state mid-execution.

### Freeze Authority
The `freeze-contract` function is callable only by the deployer (`CONTRACT-OWNER`). In production, this should be replaced with a multi-sig principal from a DAO or timelocked admin.

### Oracle-Free Design
NFT Shard has no price oracles and no external contract dependencies other than the fungible token primitives built into Clarity. This eliminates oracle manipulation attack vectors.

### Integer Overflow
Clarity uses bounded arithmetic and will throw a runtime exception (tx abort) on overflow rather than silently wrapping. All arithmetic is safe by design.

### Redemption Race
The current design requires holding ALL 10,000 shards to redeem. This prevents partial attackers from blocking redemption via dust positions, but does create a coordination challenge for DAOs.

## Audit Status
- [ ] Internal review complete (v2.0)
- [ ] External audit pending

## Disclosure History
No vulnerabilities have been disclosed for this protocol.
