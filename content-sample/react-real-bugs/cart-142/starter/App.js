import AddToCart from "./AddToCart";
import "./styles.css";

const chai = { id: "chai-250", name: "Masala chai, 250 g", price: 120 };

export default function App() {
  return (
    <main>
      <h1>Kirana Cart</h1>
      <AddToCart product={chai} />
    </main>
  );
}
