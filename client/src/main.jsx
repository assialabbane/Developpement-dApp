import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import Web3 from "web3";
import {
  ArrowLeft,
  Calculator,
  CreditCard,
  Hash,
  Layers,
  Loader2,
  RefreshCw,
  Ruler,
  Type,
  Wallet,
} from "lucide-react";
import AdditionArtifact from "./abi/Addition.json";
import CryptoConverterArtifact from "./abi/CryptoConverter.json";
import GestionChainesArtifact from "./abi/GestionChaines.json";
import PariteArtifact from "./abi/Parite.json";
import PaymentArtifact from "./abi/Payment.json";
import PositifArtifact from "./abi/Positif.json";
import RectangleArtifact from "./abi/Rectangle.json";
import TableauNombresArtifact from "./abi/TableauNombres.json";
import "./styles.css";

const rpcUrl = "http://127.0.0.1:7545";

const exercises = [
  {
    id: 1,
    key: "Addition",
    title: "Addition de deux nombres",
    shortTitle: "Somme de deux variables",
    subtitle: "Fonctions view et pure",
    icon: Calculator,
  },
  {
    id: 2,
    key: "CryptoConverter",
    title: "Conversion des cryptomonnaies",
    shortTitle: "Conversion des cryptomonnaies",
    subtitle: "Ether, Wei et MAD",
    icon: RefreshCw,
  },
  {
    id: 3,
    key: "GestionChaines",
    title: "Traitement des chaînes de caractères",
    shortTitle: "Traitement des chaînes",
    subtitle: "Manipulation de strings",
    icon: Type,
  },
  {
    id: 4,
    key: "Positif",
    title: "Tester le signe d'un nombre",
    shortTitle: "Tester le signe",
    subtitle: "Vérification de positivité",
    icon: Hash,
  },
  {
    id: 5,
    key: "Parite",
    title: "Tester la parité d'un nombre",
    shortTitle: "Tester la parité",
    subtitle: "Pair ou impair",
    icon: Hash,
  },
  {
    id: 6,
    key: "TableauNombres",
    title: "Gestion des tableaux",
    shortTitle: "Gestion des tableaux",
    subtitle: "Somme et gestion",
    icon: Layers,
  },
  {
    id: 7,
    key: "Rectangle",
    title: "Programmation orientée objet",
    shortTitle: "Formes géométriques",
    subtitle: "Surface, périmètre et carré",
    icon: Ruler,
  },
  {
    id: 8,
    key: "Payment",
    title: "Variables globales et paiement",
    shortTitle: "Variables globales",
    subtitle: "msg.sender et msg.value",
    icon: CreditCard,
  },
];

const artifacts = {
  Addition: AdditionArtifact,
  CryptoConverter: CryptoConverterArtifact,
  GestionChaines: GestionChainesArtifact,
  Parite: PariteArtifact,
  Payment: PaymentArtifact,
  Positif: PositifArtifact,
  Rectangle: RectangleArtifact,
  TableauNombres: TableauNombresArtifact,
};

function shortAddress(address) {
  if (!address) return "-";
  return `${address.slice(0, 10)}...${address.slice(-8)}`;
}

function getDeployedAddress(artifact, networkId) {
  return artifact.networks?.[networkId]?.address || "";
}

function getStoredAddress(key) {
  return localStorage.getItem(`contract.${key}`) || "";
}

function saveAddress(key, address) {
  if (address) {
    localStorage.setItem(`contract.${key}`, address);
  } else {
    localStorage.removeItem(`contract.${key}`);
  }
}

function Field({ label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function InfoBlock({ title, rows }) {
  return (
    <section className="info-block">
      <h3>{title}</h3>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || "-"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ExerciseCard({ exercise, onSelect }) {
  const Icon = exercise.icon;
  return (
    <button className="summary-card" onClick={() => onSelect(exercise.id)} type="button">
      <span>Exercice {exercise.id}</span>
      <Icon size={26} />
      <strong>{exercise.shortTitle}</strong>
      <small>{exercise.subtitle}</small>
    </button>
  );
}

function App() {
  const [page, setPage] = useState(() => {
    const exercise = Number(new URLSearchParams(window.location.search).get("ex"));
    return exercise >= 1 && exercise <= 8 ? exercise : "summary";
  });
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState("");
  const [networkId, setNetworkId] = useState("");
  const [latestBlock, setLatestBlock] = useState(null);
  const [addresses, setAddresses] = useState(() =>
    Object.fromEntries(
      exercises.map((exercise) => [
        exercise.key,
        getStoredAddress(exercise.key),
      ])
    )
  );
  const [contracts, setContracts] = useState({});
  const [status, setStatus] = useState("Connectez MetaMask pour charger les informations blockchain.");
  const [busy, setBusy] = useState(false);

  const [addition, setAddition] = useState({ a: "12", b: "8", result: "" });
  const [crypto, setCrypto] = useState({ ether: "1", wei: "1000000000000000000", result: "" });
  const [chaines, setChaines] = useState({ text: "Blockchain", a: "Smart ", b: "Contract", result: "" });
  const [positif, setPositif] = useState({ n: "-5", result: "" });
  const [parite, setParite] = useState({ n: "12", result: "" });
  const [tableau, setTableau] = useState({ n: "15", index: "0", result: "" });
  const [rectangle, setRectangle] = useState({ l: "10", w: "6", result: "" });
  const [payment, setPayment] = useState({ amount: "0.01", result: "" });

  const activeExercise = useMemo(
    () => exercises.find((exercise) => exercise.id === page),
    [page]
  );

  async function connectWallet() {
    if (!window.ethereum) {
      setStatus("MetaMask n'est pas installé.");
      return;
    }

    setBusy(true);
    try {
      const provider = window.ethereum;
      const nextWeb3 = new Web3(provider);
      const accounts = await provider.request({ method: "eth_requestAccounts" });
      const id = String(await nextWeb3.eth.net.getId());
      const block = await nextWeb3.eth.getBlock("latest");
      setWeb3(nextWeb3);
      setAccount(accounts[0]);
      setNetworkId(id);
      setLatestBlock(block);
      setStatus("Wallet connecté.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!networkId) return;
    setAddresses((current) => {
      const next = { ...current };
      exercises.forEach((exercise) => {
        if (!next[exercise.key]) {
          next[exercise.key] = getDeployedAddress(artifacts[exercise.key], networkId);
        }
      });
      return next;
    });
  }, [networkId]);

  useEffect(() => {
    if (!web3 || !networkId) return undefined;

    let cancelled = false;

    async function validateAddresses() {
      const updates = {};

      for (const exercise of exercises) {
        const deployedAddress = getDeployedAddress(artifacts[exercise.key], networkId);
        const selectedAddress = addresses[exercise.key];

        if (!selectedAddress || !web3.utils.isAddress(selectedAddress)) {
          if (deployedAddress) updates[exercise.key] = deployedAddress;
          continue;
        }

        const code = await web3.eth.getCode(selectedAddress);
        if (code === "0x" && deployedAddress && deployedAddress !== selectedAddress) {
          const deployedCode = await web3.eth.getCode(deployedAddress);
          if (deployedCode !== "0x") {
            updates[exercise.key] = deployedAddress;
          }
        }
      }

      if (cancelled || Object.keys(updates).length === 0) return;

      setAddresses((current) => {
        const next = { ...current, ...updates };
        Object.entries(updates).forEach(([key, address]) => saveAddress(key, address));
        return next;
      });
      setStatus("Adresses des contrats synchronisees avec le reseau connecte.");
    }

    validateAddresses().catch((error) => {
      if (!cancelled) setStatus(error?.message || "Verification des adresses echouee.");
    });

    return () => {
      cancelled = true;
    };
  }, [addresses, networkId, web3]);

  useEffect(() => {
    if (!web3) return;
    const nextContracts = {};
    exercises.forEach((exercise) => {
      const address = addresses[exercise.key];
      if (address && web3.utils.isAddress(address)) {
        nextContracts[exercise.key] = new web3.eth.Contract(
          artifacts[exercise.key].abi,
          address
        );
      }
    });
    setContracts(nextContracts);
  }, [addresses, web3]);

  useEffect(() => {
    if (!window.ethereum) return undefined;
    const onAccountsChanged = (accounts) => setAccount(accounts[0] || "");
    const onChainChanged = () => window.location.reload();
    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", onAccountsChanged);
      window.ethereum.removeListener("chainChanged", onChainChanged);
    };
  }, []);

  function updateAddress(key, value) {
    const address = value.trim();
    setAddresses((current) => ({ ...current, [key]: address }));
    saveAddress(key, address);
  }

  async function run(label, callback) {
    setBusy(true);
    setStatus(`${label} en cours...`);
    try {
      await callback();
      if (web3) {
        setLatestBlock(await web3.eth.getBlock("latest"));
      }
      setStatus(`${label} terminé.`);
    } catch (error) {
      setStatus(error?.message || "Opération échouée.");
    } finally {
      setBusy(false);
    }
  }

  function requireContract(key) {
    if (!contracts[key]) {
      throw new Error(`Adresse manquante ou contrat ${key} non déployé.`);
    }
    return contracts[key];
  }

  const blockRows = latestBlock
    ? [
        ["N°", String(latestBlock.number)],
        ["Hash", latestBlock.hash],
        ["Timestamp", new Date(Number(latestBlock.timestamp) * 1000).toLocaleString("fr-FR")],
        ["ParentHash", latestBlock.parentHash],
        ["Nonce", latestBlock.nonce || "N/A"],
        ["Transactions", String(latestBlock.transactions?.length || 0)],
        ["Miner", latestBlock.miner],
        ["GasLimit", String(latestBlock.gasLimit)],
        ["GasUsed", String(latestBlock.gasUsed)],
        ["Size", `${latestBlock.size || 0} bytes`],
      ]
    : [["Dernier bloc", "Non chargé"]];

  const exerciseAddress = activeExercise ? addresses[activeExercise.key] : "";

  function renderExerciseBody() {
    if (!activeExercise) return null;

    if (activeExercise.key === "Addition") {
      return (
        <>
          <div className="exercise-grid">
            <section className="action-card">
              <h3>addition1</h3>
              <pre>Variables d'état :{"\n"}nombre1 = 10 | nombre2 = 20</pre>
              <button
                onClick={() =>
                  run("Addition1", async () => {
                    const result = await requireContract("Addition").methods.additionner(10, 20).call();
                    setAddition((state) => ({ ...state, result: `10 + 20 = ${result}` }));
                  })
                }
                disabled={!contracts.Addition || busy}
                type="button"
              >
                Calculer addition1
              </button>
            </section>
            <section className="action-card">
              <h3>addition2(a, b)</h3>
              <Field label="Nombre 1" value={addition.a} onChange={(a) => setAddition({ ...addition, a })} type="number" />
              <Field label="Nombre 2" value={addition.b} onChange={(b) => setAddition({ ...addition, b })} type="number" />
              <button
                onClick={() =>
                  run("Addition2", async () => {
                    const result = await requireContract("Addition").methods.additionner(addition.a || 0, addition.b || 0).call();
                    setAddition((state) => ({ ...state, result: `${state.a} + ${state.b} = ${result}` }));
                  })
                }
                disabled={!contracts.Addition || busy}
                type="button"
              >
                Calculer addition2
              </button>
            </section>
          </div>
          <ResultBox value={addition.result} />
        </>
      );
    }

    if (activeExercise.key === "CryptoConverter") {
      return (
        <>
          <div className="exercise-grid">
            <section className="action-card">
              <h3>etherToWei</h3>
              <Field label="Montant en Ether" value={crypto.ether} onChange={(ether) => setCrypto({ ...crypto, ether })} type="number" />
              <button onClick={() => run("Conversion ETH vers Wei", async () => {
                const result = await requireContract("CryptoConverter").methods.etherToWei(crypto.ether || 0).call();
                setCrypto((state) => ({ ...state, result: `${state.ether} ETH = ${result} wei` }));
              })} disabled={!contracts.CryptoConverter || busy} type="button">Convertir</button>
            </section>
            <section className="action-card">
              <h3>weiToEther</h3>
              <Field label="Montant en Wei" value={crypto.wei} onChange={(wei) => setCrypto({ ...crypto, wei })} type="number" />
              <button onClick={() => run("Conversion Wei vers ETH", async () => {
                const result = await requireContract("CryptoConverter").methods.weiToEther(crypto.wei || 0).call();
                setCrypto((state) => ({ ...state, result: `${state.wei} wei = ${result} ETH` }));
              })} disabled={!contracts.CryptoConverter || busy} type="button">Convertir</button>
            </section>
          </div>
          <ResultBox value={crypto.result} />
        </>
      );
    }

    if (activeExercise.key === "GestionChaines") {
      return (
        <>
          <div className="exercise-grid">
            <section className="action-card">
              <h3>modifierTexte / lireTexte</h3>
              <Field label="Texte" value={chaines.text} onChange={(text) => setChaines({ ...chaines, text })} />
              <button onClick={() => run("Sauvegarde du texte", async () => {
                await requireContract("GestionChaines").methods.modifierTexte(chaines.text).send({ from: account });
                const result = await requireContract("GestionChaines").methods.lireTexte().call();
                setChaines((state) => ({ ...state, result: `Texte stocké : ${result}` }));
              })} disabled={!contracts.GestionChaines || !account || busy} type="button">Sauvegarder</button>
            </section>
            <section className="action-card">
              <h3>concatener(a, b)</h3>
              <Field label="Chaîne 1" value={chaines.a} onChange={(a) => setChaines({ ...chaines, a })} />
              <Field label="Chaîne 2" value={chaines.b} onChange={(b) => setChaines({ ...chaines, b })} />
              <button onClick={() => run("Concaténation", async () => {
                const result = await requireContract("GestionChaines").methods.concatener(chaines.a, chaines.b).call();
                setChaines((state) => ({ ...state, result }));
              })} disabled={!contracts.GestionChaines || busy} type="button">Concaténer</button>
            </section>
          </div>
          <ResultBox value={chaines.result} />
        </>
      );
    }

    if (activeExercise.key === "Positif") {
      return (
        <>
          <div className="exercise-grid single">
            <section className="action-card">
              <h3>estPositif(nombre)</h3>
              <Field label="Nombre" value={positif.n} onChange={(n) => setPositif({ ...positif, n })} type="number" />
              <button onClick={() => run("Test du signe", async () => {
                const result = await requireContract("Positif").methods.signe(positif.n || 0).call();
                setPositif((state) => ({ ...state, result: `${state.n} est ${result}` }));
              })} disabled={!contracts.Positif || busy} type="button">Tester</button>
            </section>
          </div>
          <ResultBox value={positif.result} />
        </>
      );
    }

    if (activeExercise.key === "Parite") {
      return (
        <>
          <div className="exercise-grid single">
            <section className="action-card">
              <h3>estPair(nombre)</h3>
              <Field label="Nombre" value={parite.n} onChange={(n) => setParite({ ...parite, n })} type="number" />
              <button onClick={() => run("Test de parité", async () => {
                const result = await requireContract("Parite").methods.estPair(parite.n || 0).call();
                setParite((state) => ({ ...state, result: `${state.n} est ${result ? "pair" : "impair"}` }));
              })} disabled={!contracts.Parite || busy} type="button">Tester</button>
            </section>
          </div>
          <ResultBox value={parite.result} />
        </>
      );
    }

    if (activeExercise.key === "TableauNombres") {
      return (
        <>
          <div className="exercise-grid">
            <section className="action-card">
              <h3>ajouter(nombre)</h3>
              <Field label="Nombre" value={tableau.n} onChange={(n) => setTableau({ ...tableau, n })} type="number" />
              <button onClick={() => run("Ajout dans le tableau", async () => {
                await requireContract("TableauNombres").methods.ajouter(tableau.n || 0).send({ from: account });
                const items = await requireContract("TableauNombres").methods.getNombres().call();
                setTableau((state) => ({ ...state, result: `[${items.join(", ")}]` }));
              })} disabled={!contracts.TableauNombres || !account || busy} type="button">Ajouter</button>
            </section>
            <section className="action-card">
              <h3>lire / somme</h3>
              <Field label="Index" value={tableau.index} onChange={(index) => setTableau({ ...tableau, index })} type="number" />
              <button onClick={() => run("Lecture du tableau", async () => {
                const contract = requireContract("TableauNombres");
                const value = await contract.methods.lire(tableau.index || 0).call();
                const sum = await contract.methods.somme().call();
                setTableau((state) => ({ ...state, result: `Valeur index ${state.index}: ${value} | Somme: ${sum}` }));
              })} disabled={!contracts.TableauNombres || busy} type="button">Lire</button>
            </section>
          </div>
          <ResultBox value={tableau.result} />
        </>
      );
    }

    if (activeExercise.key === "Rectangle") {
      return (
        <>
          <div className="exercise-grid single">
            <section className="action-card">
              <h3>rectangle(longueur, largeur)</h3>
              <Field label="Longueur" value={rectangle.l} onChange={(l) => setRectangle({ ...rectangle, l })} type="number" />
              <Field label="Largeur" value={rectangle.w} onChange={(w) => setRectangle({ ...rectangle, w })} type="number" />
              <button onClick={() => run("Calcul du rectangle", async () => {
                const contract = requireContract("Rectangle");
                const surface = await contract.methods.surface(rectangle.l || 0, rectangle.w || 0).call();
                const perimetre = await contract.methods.perimetre(rectangle.l || 0, rectangle.w || 0).call();
                setRectangle((state) => ({ ...state, result: `Surface: ${surface} | Périmètre: ${perimetre}` }));
              })} disabled={!contracts.Rectangle || busy} type="button">Calculer</button>
            </section>
          </div>
          <ResultBox value={rectangle.result} />
        </>
      );
    }

    return (
      <>
        <div className="exercise-grid single">
          <section className="action-card">
            <h3>payer()</h3>
            <Field label="Montant ETH" value={payment.amount} onChange={(amount) => setPayment({ ...payment, amount })} type="number" />
            <button onClick={() => run("Paiement", async () => {
              const value = web3.utils.toWei(payment.amount || "0", "ether");
              await requireContract("Payment").methods.payer().send({ from: account, value });
              const balanceWei = await requireContract("Payment").methods.getBalance().call();
              setPayment((state) => ({ ...state, result: `Solde du contrat: ${web3.utils.fromWei(balanceWei, "ether")} ETH` }));
            })} disabled={!contracts.Payment || !account || !web3 || busy} type="button">Payer</button>
          </section>
        </div>
        <ResultBox value={payment.result} />
      </>
    );
  }

  if (page === "summary") {
    return (
      <main className="summary-page">
        <section className="summary-hero">
          <span>Projet de fin de module</span>
          <h1>Développement d'une dApp pour le TP 3</h1>
          <p>Solidity · Truffle · ReactJS · Web3.js</p>
          <button onClick={connectWallet} type="button">
            <Wallet size={18} />
            {account ? shortAddress(account) : "Connecter MetaMask"}
          </button>
        </section>
        <section className="summary-grid">
          {exercises.map((exercise) => (
            <ExerciseCard exercise={exercise} key={exercise.id} onSelect={setPage} />
          ))}
        </section>
        <footer>Blockchain et Web3 · Université Moulay Ismail</footer>
      </main>
    );
  }

  return (
    <main className="exercise-page">
      <nav className="navbar">
        <strong>dApp Blockchain</strong>
        <button onClick={() => setPage("summary")} type="button">
          <ArrowLeft size={16} />
          Retour au sommaire
        </button>
        {exercises.map((exercise) => (
          <button
            className={exercise.id === page ? "nav-active" : ""}
            key={exercise.id}
            onClick={() => setPage(exercise.id)}
            type="button"
          >
            Ex{exercise.id}
          </button>
        ))}
      </nav>

      <section className="exercise-content">
        <h1>Exercice {activeExercise.id} : {activeExercise.title}</h1>
        <section className="blockchain-panel">
          <h2>Informations blockchain</h2>
          <InfoBlock title="Infos du réseau" rows={[["URL", rpcUrl], ["ID", networkId || "-"]]} />
          <InfoBlock
            title="Infos du contrat"
            rows={[
              ["Adresse", exerciseAddress || "Collez l'adresse après migration"],
              ["Compte", account || "-"],
            ]}
          />
          <label className="address-editor">
            Adresse {activeExercise.key}
            <input
              value={exerciseAddress || ""}
              onChange={(event) => updateAddress(activeExercise.key, event.target.value)}
              placeholder={`Adresse du contrat ${activeExercise.key}`}
            />
          </label>
          <InfoBlock title="Infos du dernier bloc" rows={blockRows} />
          <div className="panel-actions">
            <button onClick={connectWallet} type="button">
              {busy ? <Loader2 className="spin" size={18} /> : <Wallet size={18} />}
              Connecter / rafraîchir
            </button>
            <p>{status}</p>
          </div>
        </section>

        {renderExerciseBody()}
      </section>
    </main>
  );
}

function ResultBox({ value }) {
  return (
    <section className="result-box">
      <h3>Résultat</h3>
      <p>{value || "Aucun résultat pour le moment."}</p>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
