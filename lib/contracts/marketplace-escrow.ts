export const marketplaceEscrowAbi = [
  {
    type: "function",
    name: "createNativeEscrow",
    stateMutability: "payable",
    inputs: [{ name: "seller", type: "address" }],
    outputs: [{ name: "escrowId", type: "uint256" }]
  },
  {
    type: "function",
    name: "createTokenEscrow",
    stateMutability: "nonpayable",
    inputs: [
      { name: "seller", type: "address" },
      { name: "token", type: "address" },
      { name: "amount", type: "uint256" }
    ],
    outputs: [{ name: "escrowId", type: "uint256" }]
  },
  {
    type: "function",
    name: "release",
    stateMutability: "nonpayable",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: []
  },
  {
    type: "function",
    name: "refund",
    stateMutability: "nonpayable",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: []
  },
  {
    type: "function",
    name: "openDispute",
    stateMutability: "nonpayable",
    inputs: [{ name: "escrowId", type: "uint256" }],
    outputs: []
  },
  {
    type: "function",
    name: "resolveDispute",
    stateMutability: "nonpayable",
    inputs: [
      { name: "escrowId", type: "uint256" },
      { name: "refundBuyer", type: "bool" }
    ],
    outputs: []
  }
] as const;

export const marketplaceEscrowContract = {
  address: process.env.NEXT_PUBLIC_MARKETPLACE_ESCROW_ADDRESS as `0x${string}` | undefined,
  chainId: Number(process.env.NEXT_PUBLIC_ESCROW_CHAIN_ID || 31337),
  abi: marketplaceEscrowAbi
};
