import Cart from "./Cart";
import "./styles.css";

const fromServer = [
  { id: "chai-250", name: "Masala chai, 250 g", price: 120, qty: 2 },
  { id: "atta-5kg", name: "Atta, 5 kg", price: 290, qty: 1 },
  { id: "ghee-500", name: "Ghee, 500 ml", price: 360, qty: 1 },
];

export default function App() {
  return (
    <main>
      <h1>Kirana Cart</h1>
      <Cart initialItems={fromServer} />
    </main>
  );
}
