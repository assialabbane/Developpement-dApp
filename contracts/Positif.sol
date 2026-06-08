// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Positif {
    function estPositif(int256 nombre) external pure returns (bool) {
        return nombre > 0;
    }

    function signe(int256 nombre) external pure returns (string memory) {
        if (nombre > 0) {
            return "positif";
        }
        if (nombre < 0) {
            return "negatif";
        }
        return "nul";
    }
}
