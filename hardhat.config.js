require("@nomicfoundation/hardhat-toolbox");
// require("dotenv").config();
require("@chainlink/env-enc").config();
require("./tasks/index")
require('hardhat-deploy');

const SEPOLIA_URL = process.env.SEPOLIA_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const PRIVATE_KEY_1 = process.env.PRIVATE_KEY_1;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY

module.exports = {
  solidity: "0.8.28",
  networks:{
    sepolia:{
      url: SEPOLIA_URL,
      accounts: [PRIVATE_KEY,PRIVATE_KEY_1],
      chainId: 11155111
    }
  },
  // 关键修正：单 API Key 配置（适用于所有网络，符合 v2 API 要求）
  etherscan: {
    apiKey: ETHERSCAN_API_KEY // 直接用顶层 apiKey，不要按网络拆分
  },
  namedAccounts:{
    firstAccount:{
      default: 0
    },
    secondAccount:{
      default: 1
    }
  }

};