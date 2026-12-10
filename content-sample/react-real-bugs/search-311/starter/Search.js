import { useEffect, useState } from "react";

export default function Search({ searchProducts }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    searchProducts(query).then((found) => setResults(found));
  }, [query, searchProducts]);

  return (
    <section className="search">
      <input
        aria-label="Search products"
        placeholder="Search products"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul aria-label="Results">
        {results.map((product) => (
          <li key={product.id}>{product.name}</li>
        ))}
      </ul>
    </section>
  );
}
