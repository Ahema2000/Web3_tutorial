    // function deployFunction(){
    //     console.log('deploy FundMe')
    // }
    // module.exports.default=deployFunction

    // module.exports=async(hre)=>{
    //     const getNamedAccounts = hre.getNamedAccounts
    //     const deployments = hre.deployments
    //     console.log('deploy FundMe')
    // }

    module.exports=async({getNamedAccounts,deployments})=>{
        // const firstAccount = (await getNamedAccounts()).firstAccount
        // console.log('firstAccoiunt is ' + firstAccount)
        // console.log('deploy FundMe')
        const {firstAccount} = await getNamedAccounts()
        const {deploy} = deployments
        await deploy("FundMe",{
            from: firstAccount,
            args: [180],
            log: true
        })
    }

    module.exports.tags = ["all","FundMe"]