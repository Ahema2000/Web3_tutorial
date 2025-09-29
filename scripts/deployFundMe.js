// import {ethers} from "hardhat"  ESM 模式
//const { ethers } = require("hardhat"); //CommonJS 模块
// 关键修正：直接导入 hardhat 模块，赋值给 hre
const hre = require("hardhat");
// 从 hre 中解构 ethers（和之前的用法完全一致）
const { ethers } = hre;

async function main(){
    // create factory
    const fundMeFactory = await ethers.getContractFactory("FundMe")
    console.log("start deploy")
    // deploy contract
    const fundMe = await fundMeFactory.deploy(600)
    await fundMe.waitForDeployment()
    const contractAddress = await fundMe.getAddress();
    console.log(`contract has been deployed, contract address is: ${contractAddress}`);

    if(hre.network.config.chainId == 11155111 && process.env.ETHERSCAN_API_KEY) {
        console.log("Waiting for 5 confirmations")
        await fundMe.deploymentTransaction().wait(5) 
        await verifyFundMe(hre,fundMe.target, [600])
    } else {
        console.log("verification skipped..")
    }
// init 2 accounts
    const [firstAccount, secondAccount] = await ethers.getSigners()
    
    // fund contract with first account
    const fundTx = await fundMe.fund({value: ethers.parseEther("0.5")})
    await fundTx.wait()

    console.log(`2 accounts are ${firstAccount.address} and ${secondAccount.address}`)
    
    // check balance of contract
    const balanceOfContract = await ethers.provider.getBalance(fundMe.target)
    console.log(`Balance of the contract is ${balanceOfContract}`)

    // fund contract with second account
    const fundTxWithSecondAccount = await fundMe.connect(secondAccount).fund({value: ethers.parseEther("0.5")})
    await fundTxWithSecondAccount.wait()

    // check balance of contract
    const balanceOfContractAfterSecondFund = await ethers.provider.getBalance(fundMe.target)
    console.log(`Balance of the contract is ${balanceOfContractAfterSecondFund}`)

    // check mapping 
    const firstAccountbalanceInFundMe = await fundMe.fundersToAmount(firstAccount.address)
    const secondAccountbalanceInFundMe = await fundMe.fundersToAmount(secondAccount.address)
    console.log(`Balance of first account ${firstAccount.address} is ${firstAccountbalanceInFundMe}`)
    console.log(`Balance of second account ${secondAccount.address} is ${secondAccountbalanceInFundMe}`)
}
async function verifyFundMe(hre,fundMeAddr, args) {
    await hre.run("verify:verify", {
        address: fundMeAddr,
        constructorArguments: args,
      });
}
main().then().catch((error) => {
    console.error(error)
    process.exit(1)
})