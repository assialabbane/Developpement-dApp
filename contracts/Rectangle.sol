// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Rectangle {
    function surface(uint256 longueur, uint256 largeur) external pure returns (uint256) {
        return longueur * largeur;
    }

    function perimetre(uint256 longueur, uint256 largeur) external pure returns (uint256) {
        return 2 * (longueur + largeur);
    }

    function estCarre(uint256 longueur, uint256 largeur) external pure returns (bool) {
        return longueur == largeur;
    }
}
