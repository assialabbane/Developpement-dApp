// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract GestionChaines {
    string private texte;

    event TexteModifie(string nouveauTexte);

    function modifierTexte(string calldata nouveauTexte) external {
        texte = nouveauTexte;
        emit TexteModifie(nouveauTexte);
    }

    function lireTexte() external view returns (string memory) {
        return texte;
    }

    function concatener(
        string calldata a,
        string calldata b
    ) external pure returns (string memory) {
        return string.concat(a, b);
    }

    function longueur(string calldata valeur) external pure returns (uint256) {
        return bytes(valeur).length;
    }
}
