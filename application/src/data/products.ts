import { Product } from "../types/product.js";

export const products: Product[] = [
  {
    id: 1,
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse",
    price: 24.99,
    category: "Electronics",
    inStock: true
  },
  {
    id: 2,
    name: "Mechanical Keyboard",
    description: "Mechanical keyboard with backlighting",
    price: 79.99,
    category: "Electronics",
    inStock: true
  },
  {
    id: 3,
    name: "USB-C Hub",
    description: "Multi-port USB-C adapter",
    price: 39.99,
    category: "Accessories",
    inStock: false
  }
];