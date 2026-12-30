import { createRoot } from 'react-dom/client';
import { OrderList } from './OrderList.js';
import { OrderPage } from './OrderPage.js';

// "/" is the list and "/?order=PT-1001" is one order.
const reference = new URLSearchParams(location.search).get('order');

createRoot(document.getElementById('root')!).render(
  reference ? <OrderPage reference={reference} /> : <OrderList />,
);