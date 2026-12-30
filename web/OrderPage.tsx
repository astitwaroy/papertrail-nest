import { useEffect, useState } from 'react';
import type { HistoryEntry, OrderView } from '../src/orders.service.js';
import { STAGES } from '../src/rules.js';
import { api, LABELS } from './api.js';
import { Notes } from './OrderList.js';

type Detail = { order: OrderView; history: HistoryEntry[] };

export function OrderPage({ reference }: { reference: string }) {
  const [detail, setDetail] = useState<Detail>();
  const [changedBy, setChangedBy] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const path = `/api/orders/${encodeURIComponent(reference)}`;
  const showError = (e: Error) => setError(e.message);

  useEffect(() => {
    api(path).then(setDetail, showError);
  }, [path]);

  function move(body: object) {
    setError('');
    api(`${path}/move`, { ...body, changedBy }).then(setDetail, showError);
  }

  if (!detail) return <p>{error || 'Loading…'}</p>;
  const { order, history } = detail;
  const next = STAGES[STAGES.indexOf(order.stage) + 1];

  return (
    <>
      <a href="/">All orders</a>
      <h1>{order.reference}</h1>
      <p>
        {order.customerName}, {LABELS[order.service]}
        <br />
        {LABELS[order.stage]} since {order.stageSince}
        <br />
        Due {order.dueOn}: <span className={order.timing}>{LABELS[order.timing]}</span>
      </p>
      <Notes order={order} />

      {order.stage !== 'DELIVERED' && (
        <>
          <h2>Update</h2>
          <label>
            Your name
            <input value={changedBy} onChange={(e) => setChangedBy(e.target.value)} />
          </label>
          {order.stage === 'ON_HOLD' ? (
            <p>
              <button onClick={() => move({ action: 'resume' })}>
                Take off hold (back to {LABELS[order.heldFrom!]})
              </button>
            </p>
          ) : (
            <>
              <p>
                <button onClick={() => move({ action: 'next', to: next })}>
                  Move to {LABELS[next]}
                </button>
              </p>
              <label>
                Reason for hold
                <input value={reason} onChange={(e) => setReason(e.target.value)} />
              </label>
              <button onClick={() => move({ action: 'hold', reason })}>Put on hold</button>
            </>
          )}
        </>
      )}
      {error && <p className="error">{error}</p>}

      <h2>History</h2>
      {history.length === 0 && <p>No changes yet.</p>}
      <ul>
        {history.map((entry) => (
          <li key={entry.id}>
            {entry.changedAt}, {entry.changedBy}: {entry.change}
          </li>
        ))}
      </ul>
    </>
  );
}