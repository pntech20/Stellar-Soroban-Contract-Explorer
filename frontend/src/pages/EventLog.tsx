import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import type { ContractEvent } from '@soroban-explorer/shared';

export default function EventLog() {
  const { contractId } = useParams<{ contractId: string }>();
  const [events, setEvents] = useState<ContractEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!contractId) return;
    api.getEvents(contractId)
      .then(setEvents)
      .catch((e: Error) => setError(e.message));
  }, [contractId]);

  if (error) return <p role="alert">Error: {error}</p>;

  return (
    <main>
      <h1>Event Log</h1>
      <p>Contract: <code>{contractId}</code></p>
      {events.length === 0 ? (
        <p>No events found.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Ledger</th><th>Topics</th><th>Data</th><th>Tx Hash</th></tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev.id}>
                <td>{ev.ledger}</td>
                <td>{ev.topics.join(', ')}</td>
                <td><pre>{JSON.stringify(ev.data, null, 2)}</pre></td>
                <td><code>{ev.txHash.slice(0, 12)}…</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
