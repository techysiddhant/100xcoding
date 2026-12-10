import { useState } from "react";

export default function Cart({ initialItems }) {
  const [items, setItems] = useState(initialItems);

  function remove(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function addOne(id) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item)));
  }

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <section className="cart">
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <span className="name">{item.name}</span>
            <span className="qty">× {item.qty}</span>
            <button onClick={() => addOne(item.id)} aria-label={`Add one ${item.name}`}>
              +1
            </button>
            <button className="secondary" onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p className="total">Total: ₹{total}</p>
    </section>
  );
}
