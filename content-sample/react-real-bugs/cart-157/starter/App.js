import { useState } from "react";
import CartNotes from "./CartNotes";
import "./styles.css";

const initial = [
  { id: "chai", name: "Masala chai, 250 g", note: "" },
  { id: "biscuits", name: "Butter biscuits", note: "" },
  { id: "rusk", name: "Elaichi rusk", note: "" },
];

export default function App() {
  const [items, setItems] = useState(initial);
  return (
    <main>
      <h1>Your cart</h1>
      <CartNotes items={items} onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))} />
      <button className="reset" onClick={() => setItems(initial)}>Reset cart</button>
    </main>
  );
}
