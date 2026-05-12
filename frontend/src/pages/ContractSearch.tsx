import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ContractSearch() {
  const [contractId, setContractId] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const id = contractId.trim();
    if (id) navigate(`/contract/${id}`);
  }

  return (
    <main>
      <h1>Soroban Contract Explorer</h1>
      <p>Search any Soroban smart contract by its contract ID to inspect state, events, and decoded function calls.</p>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Contract ID (e.g. CAAAAAAA...)"
          value={contractId}
          onChange={(e) => setContractId(e.target.value)}
          aria-label="Contract ID"
        />
        <button type="submit">Explore</button>
      </form>
    </main>
  );
}
