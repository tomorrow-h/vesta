import type { Product } from "./types";

export const recentOrdersData: Product[] = [
  {
    id: 1,
    name: "Sofa Vesta Nordic",
    variants: 2,
    category: "livingRoom",
    price: "$2399.00",
    status: "delivered",
    image: "/images/product-placeholder.svg",
  },
  {
    id: 2,
    name: "Giuong Vesta Oak",
    variants: 1,
    category: "bedroom",
    price: "$879.00",
    status: "pending",
    image: "/images/product-placeholder.svg",
  },
  {
    id: 3,
    name: "Ban an Vesta Family",
    variants: 2,
    category: "diningRoom",
    price: "$1869.00",
    status: "delivered",
    image: "/images/product-placeholder.svg",
  },
  {
    id: 4,
    name: "Ban lam viec Vesta",
    variants: 2,
    category: "office",
    price: "$1699.00",
    status: "canceled",
    image: "/images/product-placeholder.svg",
  },
  {
    id: 5,
    name: "Ke trang tri Vesta",
    variants: 1,
    category: "decor",
    price: "$240.00",
    status: "delivered",
    image: "/images/product-placeholder.svg",
  },
];
