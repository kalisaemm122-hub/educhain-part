import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import MarketplaceArtifact from "../artifacts/Marketplace.json"; // ABI copied into frontend/src/artifacts

const contractAddress = "YOUR_DEPLOYED_CONTRACT_ADDRESS";

export default function Marketplace() {
  const [account, setAccount] = useState(null);
  const [items, setItems] = useState([]);
  const [ownedItems, setOwnedItems] = useState([]);
  const [txStatus, setTxStatus] = useState("");

  // Connect MetaMask
  async function connectWallet() {
    if (!window.ethereum) {
      alert("MetaMask not found!");
      return;
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    setAccount(await signer.getAddress());
  }

  // Load available resources
  async function loadItems() {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(contractAddress, MarketplaceArtifact.abi, provider);

    const count = await contract.itemCount();
    const loaded = [];
    for (let i = 0; i < count; i++) {
      loaded.push(await contract.items(i));
    }
    setItems(loaded);
  }

  // Purchase resource
  async function buyItem(id, price) {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(contractAddress, MarketplaceArtifact.abi, signer);

    try {
      setTxStatus("Transaction pending...");
      const tx = await contract.buyItem(id, { value: price });
      await tx.wait();
      setTxStatus("Purchase confirmed!");
      loadOwnedItems(); // refresh owned resources
    } catch (err) {
      setTxStatus("Transaction failed.");
    }
  }

  // Display owned resources
  async function loadOwnedItems() {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(contractAddress, MarketplaceArtifact.abi, provider);

    const count = await contract.itemCount();
    const owned = [];
    for (let i = 0; i < count; i++) {
      const item = await contract.items(i);
      if (item.seller !== account && item.sold) {
        owned.push(item);
      }
    }
    setOwnedItems(owned);
  }

  useEffect(() => {
    if (account) {
      loadItems();
      loadOwnedItems();
    }
  }, [account]);

  return (
    <div>
      <h1>Marketplace DApp</h1>
      {!account ? (
        <button onClick={connectWallet}>Connect MetaMask</button>
      ) : (
        <p>Connected: {account}</p>
      )}

      <h2>Available Resources</h2>
      <ul>
        {items.map((item, idx) => (
          <li key={idx}>
            {item.name} - {item.price.toString()} wei
            {!item.sold && (
              <button onClick={() => buyItem(idx, item.price)}>Buy</button>
            )}
          </li>
        ))}
      </ul>

      <h2>Owned Resources</h2>
      <ul>
        {ownedItems.map((item, idx) => (
          <li key={idx}>{item.name} - {item.price.toString()} wei</li>
        ))}
      </ul>

      {txStatus && <p>{txStatus}</p>}
    </div>
  );
}
