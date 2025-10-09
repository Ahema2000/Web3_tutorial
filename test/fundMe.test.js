const { ethers } = require("hardhat")
const {assert} = require("chai")


describe("test fundMe contract",function name() {
    it("test if the owner is msg.sender",async function name() {
        const fundMeFactory = await ethers.getContractFactory("FundMe")
        const fundMe = await fundMeFactory.deploy(180)
        await fundMe.waitForDeployment()
        console.log("合约已部署，开始读取 owner...");
        const [firstAccount] = await ethers.getSigners()
        ownerAddr = await fundMe.owner()
        console.log("成功读取 owner：", ownerAddr);
        assert.equal(ownerAddr,firstAccount.address)
        console.log("测试通过！");
    })
})

