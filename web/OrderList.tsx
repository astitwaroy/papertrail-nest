import { useEffect, useState } from 'react';
import type { OrderView } from '../src/orders.service.js';
import { STAGES } from '../src/rules.js';
import { api, LABELS } from './api.js';

export function OrderList() {
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [stage, setStage] = useState('');
  const [timing, setTiming] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/orders').then(setOrders, (e: Error) => setError(e.message));
  }, []);

  const shown = orders.filter(
    (order) => (!stage || order.stage === stage) && (!timing || order.timing === timing),
  );

  return (
    <>
      <h1>Orders</h1>
      {error && <p className="error">{error}</p>}
      <label>
        Stage
        <select value={stage} onChange={(e) => setStage(e.target.value)}>
          <option value="">All</option>
          {[...STAGES, 'ON_HOLD'].map((s) => (
            <option key={s} value={s}>{LABELS[s]}</option>
          ))}
        </select>
      </label>
      <label>
        Late or at risk
        <select value={timing} onChange={(e) => setTiming(e.target.value)}>
          <option value="">All</option>
          <option value="LATE">Late</option>
          <option value="AT_RISK">At risk</option>
        </select>
      </label>
      <p>{shown.length} orders</p>
      <table>
        <thead>
          <tr><th>Order</th><th>Customer</th><th>Service</th><th>Stage</th><th>Due</th><th>Status</th><th>Notes</th></tr>
        </thead>
        <tbody>
          {shown.map((order) => (
            <tr key={order.reference}>
              <td><a href={`/?order=${order.reference}`}>{order.reference}</a></td>
              <td>{order.customerName}</td>
              <td>{LABELS[order.service]}</td>
              <td>{LABELS[order.stage]}</td>
              <td>{order.dueOn}</td>
              <td className={order.timing}>{LABELS[order.timing]}</td>
              <td><Notes order={order} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export function Notes({ order }: { order: OrderView }) {
  return (
    <>
      {order.stage === 'ON_HOLD' && <div>Hold: {order.holdReason ?? 'no reason recorded'}</div>}
      {order.neededBy && <div>Customer needs it by {order.neededBy}</div>}
      {order.duplicates.length > 0 && <div>Possible duplicate of {order.duplicates.join(', ')}</div>}
    </>
  );
}