// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Parite {
    function estPair(uint256 nombre) external pure returns (bool) {
        return nombre % 2 == 0;
    }

    function estImpair(uint256 nombre) external pure returns (bool) {
        return nombre % 2 != 0;
    }
}
