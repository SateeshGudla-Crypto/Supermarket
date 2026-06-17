import { Product, Order } from './types';

export const initialProducts: Product[] = [
  // Produce
  {
    id: 'prod-1',
    name: 'Fuji Apples',
    category: 'Produce',
    price: 1.99,
    stock: 42,
    minThreshold: 15,
    unit: 'kg',
    icon: 'Apple'
  },
  {
    id: 'prod-2',
    name: 'Organic Carrots',
    category: 'Produce',
    price: 1.29,
    stock: 8, // Low Stock Alert!
    minThreshold: 15,
    unit: 'pack',
    icon: 'Carrot'
  },
  {
    id: 'prod-3',
    name: 'Fresh Spinach Leaves',
    category: 'Produce',
    price: 2.49,
    stock: 4, // Low Stock Alert!
    minThreshold: 10,
    unit: 'pack',
    icon: 'Leaf'
  },
  {
    id: 'prod-4',
    name: 'Cavendish Bananas',
    category: 'Produce',
    price: 0.89,
    stock: 65,
    minThreshold: 20,
    unit: 'kg',
    icon: 'Banana'
  },

  // Dairy
  {
    id: 'prod-5',
    name: 'Whole Milk (1 Gal)',
    category: 'Dairy',
    price: 3.49,
    stock: 24,
    minThreshold: 10,
    unit: 'bottle',
    icon: 'Milk'
  },
  {
    id: 'prod-6',
    name: 'Cheddar Cheese Block',
    category: 'Dairy',
    price: 4.99,
    stock: 6, // Low Stock Alert!
    minThreshold: 10,
    unit: 'pcs',
    icon: 'Cheese'
  },
  {
    id: 'prod-7',
    name: 'Organic Brown Eggs (Dz)',
    category: 'Dairy',
    price: 3.99,
    stock: 35,
    minThreshold: 12,
    unit: 'pack',
    icon: 'Egg'
  },

  // Bakery
  {
    id: 'prod-8',
    name: 'Sourdough Bread Boule',
    category: 'Bakery',
    price: 4.50,
    stock: 15,
    minThreshold: 8,
    unit: 'pcs',
    icon: 'Wheat'
  },
  {
    id: 'prod-9',
    name: 'Butter Croissants (4-Pack)',
    category: 'Bakery',
    price: 3.99,
    stock: 3, // Low Stock Alert!
    minThreshold: 8,
    unit: 'pack',
    icon: 'Croissant'
  },
  {
    id: 'prod-10',
    name: 'Choc-Chip Bakery Cookies',
    category: 'Bakery',
    price: 2.99,
    stock: 18,
    minThreshold: 10,
    unit: 'pack',
    icon: 'Cookie'
  },

  // Meat & Seafood
  {
    id: 'prod-11',
    name: 'Fresh Atlantic Salmon',
    category: 'Meat & Seafood',
    price: 13.99,
    stock: 10,
    minThreshold: 6,
    unit: 'kg',
    icon: 'Fish'
  },
  {
    id: 'prod-12',
    name: 'Premium Ribeye Steak',
    category: 'Meat & Seafood',
    price: 18.99,
    stock: 4, // Low Stock Alert!
    minThreshold: 6,
    unit: 'pcs',
    icon: 'Beef'
  },
  {
    id: 'prod-13',
    name: 'Organic Chicken Breasts',
    category: 'Meat & Seafood',
    price: 8.49,
    stock: 22,
    minThreshold: 10,
    unit: 'kg',
    icon: 'Utensils'
  },

  // Pantry
  {
    id: 'prod-14',
    name: 'Organic Extra Virgin Olive Oil',
    category: 'Pantry',
    price: 12.99,
    stock: 15,
    minThreshold: 5,
    unit: 'bottle',
    icon: 'Container'
  },
  {
    id: 'prod-15',
    name: 'Artisan Pasta Penne',
    category: 'Pantry',
    price: 1.49,
    stock: 50,
    minThreshold: 15,
    unit: 'pack',
    icon: 'Package'
  },
  {
    id: 'prod-16',
    name: 'Classic Tomato Soup',
    category: 'Pantry',
    price: 1.99,
    stock: 2, // Low Stock Alert! Custom mock to show critical low
    minThreshold: 8,
    unit: 'pcs',
    icon: 'Soup'
  },

  // Beverages
  {
    id: 'prod-17',
    name: 'Cold Brew Bottled Coffee',
    category: 'Beverages',
    price: 3.49,
    stock: 14,
    minThreshold: 10,
    unit: 'bottle',
    icon: 'Coffee'
  },
  {
    id: 'prod-18',
    name: 'Sparkling Mineral Water',
    category: 'Beverages',
    price: 1.19,
    stock: 90,
    minThreshold: 20,
    unit: 'bottle',
    icon: 'Sparkles'
  },
  {
    id: 'prod-19',
    name: 'Premium Orange Juice 1L',
    category: 'Beverages',
    price: 4.49,
    stock: 11,
    minThreshold: 8,
    unit: 'bottle',
    icon: 'CupSoda'
  }
];

export const initialOrders: Order[] = [
  {
    id: 'ord-1042',
    customerName: 'Aria Dev',
    customerEmail: 'aria.dev@example.com',
    customerAddress: '42 Infinite Loop, Silicon Valley, CA 94025',
    items: [
      { productId: 'prod-5', productName: 'Whole Milk (1 Gal)', price: 3.49, quantity: 2, unit: 'bottle' },
      { productId: 'prod-8', productName: 'Sourdough Bread Boule', price: 4.50, quantity: 1, unit: 'pcs' },
      { productId: 'prod-15', productName: 'Artisan Pasta Penne', price: 1.49, quantity: 3, unit: 'pack' }
    ],
    subtotal: 15.95,
    tax: 1.36,
    total: 17.31,
    status: 'Completed',
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString() // 36 hours ago
  },
  {
    id: 'ord-1043',
    customerName: 'Marcus Miller',
    customerEmail: 'marcus.m@example.com',
    customerAddress: '789 Pine Street, San Francisco, CA 94108',
    items: [
      { productId: 'prod-1', productName: 'Fuji Apples', price: 1.99, quantity: 3, unit: 'kg' },
      { productId: 'prod-12', productName: 'Premium Ribeye Steak', price: 18.99, quantity: 2, unit: 'pcs' },
      { productId: 'prod-19', productName: 'Premium Orange Juice 1L', price: 4.49, quantity: 1, unit: 'bottle' }
    ],
    subtotal: 48.44,
    tax: 4.12,
    total: 52.56,
    status: 'Preparing',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    id: 'ord-1044',
    customerName: 'Sofia Thorne',
    customerEmail: 'sofia.t@example.com',
    customerAddress: '202 Oak Avenue, Palo Alto, CA 94301',
    items: [
      { productId: 'prod-10', productName: 'Choc-Chip Bakery Cookies', price: 2.99, quantity: 2, unit: 'pack' },
      { productId: 'prod-7', productName: 'Organic Brown Eggs (Dz)', price: 3.99, quantity: 1, unit: 'pack' },
      { productId: 'prod-18', productName: 'Sparkling Mineral Water', price: 1.19, quantity: 6, unit: 'bottle' }
    ],
    subtotal: 17.11,
    tax: 1.45,
    total: 18.56,
    status: 'Pending',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString() // 15 mins ago
  }
];
