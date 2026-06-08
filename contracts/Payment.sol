// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Payment {
    address public owner;

    event PaymentReceived(address indexed sender, uint256 amount);
    event Withdrawal(address indexed receiver, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    receive() external payable {
        emit PaymentReceived(msg.sender, msg.value);
    }

    function payer() external payable {
        require(msg.value > 0, "Amount required");
        emit PaymentReceived(msg.sender, msg.value);
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    function retirer(uint256 montant) external onlyOwner {
        require(montant <= address(this).balance, "Insufficient balance");
        payable(owner).transfer(montant);
        emit Withdrawal(owner, montant);
    }
}
