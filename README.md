# dApp de gestion des TPs

Cette application contient une logique blockchain complète pour gérer des travaux pratiques:

- un enseignant publie un TP avec sujet, description et deadline;
- un enseignant inscrit les étudiants;
- un étudiant inscrit remet un livrable sous forme d'URI;
- un enseignant consulte les soumissions et attribue une note sur 20;
- les actions importantes émettent des événements Solidity.

## Structure

```text
contracts/              Smart contracts Solidity
migrations/             Scripts de déploiement Truffle
client/                 Frontend React + Web3 + MetaMask
```

## Lancement local

1. Démarrer Ganache sur `127.0.0.1:7545`.
2. Compiler les contrats:

```bash
npm run compile
```

3. Déployer le contrat:

```bash
npm run migrate:reset
```

4. Copier l'adresse affichée pour `TPManager deployed at`.
5. Lancer le frontend:

```bash
npm run client
```

6. Dans le frontend, connecter MetaMask au même réseau Ganache puis coller l'adresse du contrat.

Le compte qui déploie le contrat devient automatiquement `owner` et `teacher`.
