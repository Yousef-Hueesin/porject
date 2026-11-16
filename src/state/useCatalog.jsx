import { useState } from "react";

export function useCatalog() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  return { products, setProducts, error, setError };
}
