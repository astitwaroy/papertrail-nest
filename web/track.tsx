import { useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api.js';

function TrackPage() {
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const [answer, setAnswer] = useState('');

  function track(event: FormEvent) {
    event.preventDefault();
    api('/api/track', { reference, email }).then(
      (order) => setAnswer(`${order.reference}: ${order.message}`),
      (error: Error) => setAnswer(error.message),
    );
  }

  return (
    <form onSubmit={track}>
      <h1>Track your order</h1>
      <label>
        Order reference
        <input required value={reference} onChange={(e) => setReference(e.target.value)} />
      </label>
      <label>
        Email
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button>Track</button>
      <p role="status">{answer}</p>
    </form>
  );
}

createRoot(document.getElementById('root')!).render(<TrackPage />);