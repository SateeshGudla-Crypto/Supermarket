export type Category = 'Produce' | 'Dairy' | 'Bakery' | 'Meat & Seafood' | 'Pantry' | 'Beverages';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  stock: number;
  minThreshold: number; // Trigger warning below this level
  unit: string;         // e.g. "kg", "pcs", "litre", "pack"
  icon: string;         // Lucide-react icon identifier
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Preparing' | 'Out for Delivery' | 'Completed' | 'Cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  unit: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string; // ISO string text
}
