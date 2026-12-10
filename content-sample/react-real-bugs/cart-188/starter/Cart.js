import { useState } from "react";

export default function Cart({ initialItems }) {
  const [items, setItems] = useState(initialItems);

  function remove(id) {
    const index = items.findIndex((item) => item.id === id);
    items.splice(index, 1);
    setItems(items);
  }

  function addOne(id) {
    const item = items.find((i) => i.id === id);
    item.qty += 1;
    setItems(items);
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
