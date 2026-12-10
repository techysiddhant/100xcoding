import Search from "./Search";
import "./styles.css";

const catalogue = ["Masala chai", "Chana dal", "Cheese slices", "Chikki", "Chilli flakes", "Atta", "Ghee"];

// Like a real network on a slow phone: short queries take longer to answer.
function searchProducts(query) {
  const delay = Math.max(150, 1000 - query.length * 250);
  const found = catalogue
    .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
    .map((name) => ({ id: name, name }));
  return new Promise((resolve) => setTimeout(() => resolve(found), delay));
}

export default function App() {
  return (
    <main>
      <h1>Kirana Cart</h1>
      <Search searchProducts={searchProducts} />
    </main>
  );
}
