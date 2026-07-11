"use client";

import { QueryClient } from "@tanstack/react-query";
import { createConfig, http } from "wagmi";
import { hardhat, sepolia } from "wagmi/chains";

export const queryClient = new QueryClient();

export const wagmiConfig = createConfig({
  chains: [sepolia, hardhat],
  transports: {
    [sepolia.id]: http(process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || undefined),
    [hardhat.id]: http(process.env.NEXT_PUBLIC_LOCAL_CHAIN_RPC_URL || "http://127.0.0.1:8545")
  },
  ssr: true
});
