// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

contract FundMe {
    mapping (address => uint256) public fundersToAmount;

    uint256 constant MINIMUM_VALUE = 100 * 10 ** 18; //wei

    AggregatorV3Interface internal dataFeed; 

    uint256 constant TARGET = 1000;

    address public  owner;

    uint256 deploymentTimestamp;
    uint256 lockTime; 

    address ERC20Addr;

    bool public getFundSuccess = false;

    constructor(uint256 _lockTime) {
        // sepolia testnet
        dataFeed = AggregatorV3Interface(0x694AA1769357215DE4FAC081bf1f309aDC325306);
        owner = msg.sender;
        deploymentTimestamp = block.timestamp;
        lockTime = _lockTime;
    }

    function fund() external payable {
        require(convertETH2Usd(msg.value) >= MINIMUM_VALUE,"Send More");
        require(block.timestamp < deploymentTimestamp + lockTime,"window is closed");
        fundersToAmount[msg.sender] += msg.value;
    }

    /**
     * Returns the latest answer.
     */
    function getChainlinkDataFeedLatestAnswer() public view returns (int) {
        // prettier-ignore
        (
            /* uint80 roundId */,
            int256 answer,
            /*uint256 startedAt*/,
            /*uint256 updatedAt*/,
            /*uint80 answeredInRound*/
        ) = dataFeed.latestRoundData();
        return answer;
    }

    function convertETH2Usd(uint256 ethAmount) internal view returns(uint256) {

        uint256 ethPrice = uint256(getChainlinkDataFeedLatestAnswer());
        
        return ethAmount * ethPrice / 10**8;
    }

    function getFund() external windowClosed onlyOwner{
        require(convertETH2Usd(address(this).balance) >= TARGET,"Target is not reached");
        // require(msg.sender == owner,"You are not owner");
        // require(block.timestamp >= deploymentTimestamp + lockTime,"window is not closed");
        payable(msg.sender).transfer(address(this).balance);
        getFundSuccess = true;
    }

    function transferOwnership(address _newOwner) external onlyOwner{
        // require(msg.sender == owner,"You are not owner");
        owner = _newOwner;
    }

    function reFund() external windowClosed{
        require(convertETH2Usd(address(this).balance) < TARGET,"Target is reached");
        require(fundersToAmount[msg.sender] != 0,"there is no fund for you");
        // require(block.timestamp >= deploymentTimestamp + lockTime,"window is not closed");
        (bool success,) = payable(msg.sender).call{value: fundersToAmount[msg.sender]}("");
        fundersToAmount[msg.sender] = 0;
        require(success,"refund fail");
    }

    function setFunderToAmount(address funder,uint256 amountToUpdate) external {
        require(msg.sender == ERC20Addr,"No Permission");
        fundersToAmount[funder] = amountToUpdate;
    }
    function setERC20Addr(address _ERC20Addr) public onlyOwner{
        ERC20Addr = _ERC20Addr;
    }

    modifier windowClosed(){
        require(block.timestamp >= deploymentTimestamp + lockTime,"window is not closed");
        _;
    }

    modifier onlyOwner(){
        require(msg.sender == owner,"You are not owner");
        _;
    }

}