import "@nomicfoundation/hardhat-toolbox";
import "dotenv/config";
import { createRequire } from "node:module";
import { subtask, type HardhatUserConfig } from "hardhat/config.js";
import { TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD } from "hardhat/builtin-tasks/task-names.js";

const require = createRequire(import.meta.url);
const localSolc = require("solc") as { version: () => string };
const localSolcPath = require.resolve("solc/soljson.js");

subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD).setAction(async ({ solcVersion }: { solcVersion: string }) => {
  return {
    version: solcVersion,
    longVersion: localSolc.version(),
    compilerPath: localSolcPath,
    isSolcJs: true
  };
});

const deployerPrivateKey = process.env.DEPLOYER_PRIVATE_KEY || "";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      chainId: 31337
    },
    localhost: {
      url: process.env.NEXT_PUBLIC_LOCAL_CHAIN_RPC_URL || "http://127.0.0.1:8545",
      chainId: 31337
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || "",
      accounts: deployerPrivateKey ? [deployerPrivateKey] : []
    }
  }
};

export default config;
