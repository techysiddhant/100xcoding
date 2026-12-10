import { useState } from "react";

export default function AddToCart({ product }) {
  const [qty, setQty] = useState(0);

  function addTwo() {
    setQty((q) => q + 1);
    setQty((q) => q + 1);
  }

  return (
    <div className="product">
      <h2>{product.name}</h2>
      <p className="price">₹{product.price}</p>
      <button onClick={addTwo}>Add 2</button>
      <p className="qty">In cart: {qty}</p>
    </div>
  );
}
