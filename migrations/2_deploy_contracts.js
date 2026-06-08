const Addition = artifacts.require("Addition");
const CryptoConverter = artifacts.require("CryptoConverter");
const GestionChaines = artifacts.require("GestionChaines");
const Parite = artifacts.require("Parite");
const Payment = artifacts.require("Payment");
const Positif = artifacts.require("Positif");
const Rectangle = artifacts.require("Rectangle");
const TableauNombres = artifacts.require("TableauNombres");

module.exports = async function (deployer) {
  await deployer.deploy(Addition);
  await deployer.deploy(CryptoConverter, 30000);
  await deployer.deploy(GestionChaines);
  await deployer.deploy(Parite);
  await deployer.deploy(Payment);
  await deployer.deploy(Positif);
  await deployer.deploy(Rectangle);
  await deployer.deploy(TableauNombres);

  const deployed = {
    Addition: await Addition.deployed(),
    CryptoConverter: await CryptoConverter.deployed(),
    GestionChaines: await GestionChaines.deployed(),
    Parite: await Parite.deployed(),
    Payment: await Payment.deployed(),
    Positif: await Positif.deployed(),
    Rectangle: await Rectangle.deployed(),
    TableauNombres: await TableauNombres.deployed(),
  };

  console.log("\nAdresses des contrats a coller dans le frontend:");
  Object.entries(deployed).forEach(([name, instance]) => {
    console.log(`${name}: ${instance.address}`);
  });
};
