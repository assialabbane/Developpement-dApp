// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TableauNombres {
    uint256[] private nombres;

    event NombreAjoute(uint256 nombre);
    event TableauVide();

    function ajouter(uint256 nombre) external {
        nombres.push(nombre);
        emit NombreAjoute(nombre);
    }

    function lire(uint256 index) external view returns (uint256) {
        require(index < nombres.length, "Index out of bounds");
        return nombres[index];
    }

    function taille() external view returns (uint256) {
        return nombres.length;
    }

    function somme() external view returns (uint256 total) {
        for (uint256 i = 0; i < nombres.length; i++) {
            total += nombres[i];
        }
    }

    function vider() external {
        delete nombres;
        emit TableauVide();
    }

    function getNombres() external view returns (uint256[] memory) {
        return nombres;
    }
}
