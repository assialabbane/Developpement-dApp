// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CryptoConverter {
    uint256 public ethToMadRate;
    address public owner;

    event RateUpdated(uint256 newRate);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor(uint256 initialRate) {
        require(initialRate > 0, "Rate must be positive");
        owner = msg.sender;
        ethToMadRate = initialRate;
    }

    function setEthToMadRate(uint256 newRate) external onlyOwner {
        require(newRate > 0, "Rate must be positive");
        ethToMadRate = newRate;
        emit RateUpdated(newRate);
    }

    function weiToEther(uint256 amountWei) external pure returns (uint256) {
        return amountWei / 1 ether;
    }

    function etherToWei(uint256 amountEther) external pure returns (uint256) {
        return amountEther * 1 ether;
    }

    function etherToMad(uint256 amountEther) external view returns (uint256) {
        return amountEther * ethToMadRate;
    }
}
