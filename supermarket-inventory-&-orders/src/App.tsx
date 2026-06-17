/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Product, Order, OrderStatus } from './types';
import { initialProducts, initialOrders } from './initialData';
import CustomerShop from './components/CustomerShop';
import ManagerDashboard from './components/ManagerDashboard';
import { 
  Store, 
  ShieldCheck, 
  RefreshCw, 
  AlertTriangle, 
  HelpCircle,
  ShoppingBag,
  Clock
} from 'lucide-react';

export default function App() {
  
  // Unified Products State (Loaded from localStorage, falling back to rich seed data)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const savedProducts = localStorage.getItem('sm_products_v1');
      return savedProducts ? JSON.parse(savedProducts) : initialProducts;
    } catch (e) {
      console.error('Error loading products from localStorage', e);
      return initialProducts;
    }
  });

  // Unified Orders State (Loaded from localStorage)
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const savedOrders = localStorage.getItem('sm_orders_v1');
      return savedOrders ? JSON.parse(savedOrders) : initialOrders;
    } catch (e) {
      console.error('Error loading orders from localStorage', e);
      return initialOrders;
    }
  });

  // Active View Tab: 'shop' is Client portal, 'manager' is Back-office panel
  const [activeTab, setActiveTab] = useState<'shop' | 'manager'>('shop');

  // Sync products to Local Storage
  useEffect(() => {
    localStorage.setItem('sm_products_v1', JSON.stringify(products));
  }, [products]);

  // Sync orders to Local Storage
  useEffect(() => {
    localStorage.setItem('sm_orders_v1', JSON.stringify(orders));
  }, [orders]);


  // Handler: Customer places an order on the checkout screen
  const handlePlaceOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): string => {
    const generatedId = `ord-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      ...orderData,
      id: generatedId,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    // Deduct stock levels for items ordered
    setProducts(prevProducts => {
      return prevProducts.map(product => {
        const itemOrdered = orderData.items.find(item => item.productId === product.id);
        if (itemOrdered) {
          return {
            ...product,
            stock: Math.max(0, product.stock - itemOrdered.quantity) // clamp to 0
          };
        }
        return product;
      });
    });

    // Add order to list
    setOrders(prevOrders => [newOrder, ...prevOrders]);
    return generatedId;
  };


  // Handler: Store Manager Quick-Restocks an item in stock table
  const handleRestock = (productId: string, amount: number) => {
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        if (p.id === productId) {
          return { ...p, stock: p.stock + amount };
        }
        return p;
      });
    });
  };


  // Handler: Store Manager edits a product row inline
  const handleUpdateProduct = (productId: string, updatedFields: Partial<Product>) => {
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        if (p.id === productId) {
          return { ...p, ...updatedFields };
        }
        return p;
      });
    });
  };


  // Handler: Store Manager adds a brand new product to the shelves
  const handleCreateProduct = (newProduct: Omit<Product, 'id'>) => {
    const generatedId = `prod-${Math.floor(100 + Math.random() * 900)}`;
    const product: Product = {
      ...newProduct,
      id: generatedId
    };

    setProducts(prevProducts => [...prevProducts, product]);
  };


  // Handler: Operator updates stage status of an order (Pending -> Preparing -> Shipped -> Completed)
  // Reverting to Cancelled status returns items back to system shelves
  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders(prevOrders => {
      return prevOrders.map(order => {
        if (order.id !== orderId) return order;

        // Stock refund logic: transitions from ACTIVE status to CANCELLED status
        if (newStatus === 'Cancelled' && order.status !== 'Cancelled') {
          setProducts(prevProducts => {
            return prevProducts.map(p => {
              const matchedItem = order.items.find(item => item.productId === p.id);
              if (matchedItem) {
                return { ...p, stock: p.stock + matchedItem.quantity };
              }
              return p;
            });
          });
        }

        // Active status recovery logic: transitions OUT OF Cancelled status back to positive
        if (order.status === 'Cancelled' && newStatus !== 'Cancelled') {
          setProducts(prevProducts => {
            return prevProducts.map(p => {
              const matchedItem = order.items.find(item => item.productId === p.id);
              if (matchedItem) {
                return { ...p, stock: Math.max(0, p.stock - matchedItem.quantity) };
              }
              return p;
            });
          });
        }

        return { ...order, status: newStatus };
      });
    });
  };


  // Handler: Remove product entirely from catalog
  const handleDeleteProduct = (productId: string) => {
    setProducts(prevProducts => prevProducts.filter(p => p.id !== productId));
  };


  // Reset application database back to original preloaded seeds for testing
  const handleResetDatabase = () => {
    if (confirm('Are you sure you want to reset all inventory counts and order histories back to fresh system seeds?')) {
      setProducts(initialProducts);
      setOrders(initialOrders);
    }
  };


  // System Alarm Calculation
  const globalAlertsCount = products.filter(p => p.stock <= p.minThreshold).length;

  return (
    <div id="supermarket-root-theme" className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans flex flex-col selection:bg-slate-200">
      
      {/* Editorial Navigation Header */}
      <header className="bg-[#FDFCFB] border-b border-black/80 sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          
          {/* Logo / Editorial Stamp */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-black/55 mb-1.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-700"></span>
              Operational Dispatch
            </span>
            <div className="flex items-baseline space-x-3">
              <h1 className="text-4xl md:text-5xl font-serif italic font-light tracking-tight text-slate-900 leading-none">
                The Green Grocer
              </h1>
              <span className="text-xs font-mono tracking-tighter text-slate-400">v1.4</span>
            </div>
            <p className="text-[11px] font-serif text-slate-500 mt-1 italic">
              Live stock metrics & customer fulfillment log
            </p>
          </div>

          {/* Quick Metrics (Visualizer of Stock Efficiency/Manager alerts) */}
          <div className="flex flex-wrap items-center gap-4 text-xs">
            
            {globalAlertsCount > 0 ? (
              <div className="flex items-center space-x-2 border border-red-300 bg-red-50/50 px-3.5 py-1.5 text-red-800 font-medium">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="font-mono">{globalAlertsCount} stock alerts</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 border border-black/10 px-3.5 py-1.5 text-emerald-800 font-semibold bg-emerald-50/20">
                <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse"></span>
                <span>Active Stock Stable</span>
              </div>
            )}

            {/* Core Tab Swapper - Crafted as fine letterpress print press toggles */}
            <div className="flex border border-black p-0.5 bg-white">
              <button
                onClick={() => setActiveTab('shop')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === 'shop'
                    ? 'bg-black text-white'
                    : 'text-black/60 hover:text-black hover:bg-slate-50'
                }`}
              >
                <span>Browse Catalog</span>
              </button>
              <button
                onClick={() => setActiveTab('manager')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1.5 ${
                  activeTab === 'manager'
                    ? 'bg-black text-white'
                    : 'text-black/60 hover:text-black hover:bg-slate-50'
                }`}
              >
                <span>Store Manager</span>
                {globalAlertsCount > 0 && (
                  <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                )}
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* Main Workspace Portal */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 py-10">
        {activeTab === 'shop' ? (
          <CustomerShop 
            products={products} 
            onPlaceOrder={handlePlaceOrder} 
          />
        ) : (
          <ManagerDashboard 
            products={products}
            orders={orders}
            onRestock={handleRestock}
            onUpdateProduct={handleUpdateProduct}
            onCreateProduct={handleCreateProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteProduct={handleDeleteProduct}
          />
        )}
      </main>

      {/* Footer system */}
      <footer className="bg-white text-slate-800 py-8 border-t border-black/20 text-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center space-x-3">
            <div className="h-2.5 w-2.5 bg-green-600 rounded-full animate-pulse"></div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">
              Terminal System ID: POS-X1 • ENCRYPTED CONNECTION
            </span>
          </div>

          <p className="text-center text-slate-400 text-[10px] font-serif italic max-w-md">
            All system states are synchronized instantaneously across views. Active orders commit real-time deduction queries to ValuePack shelves.
          </p>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleResetDatabase}
              className="text-black border border-black hover:bg-black hover:text-white transition duration-200 cursor-pointer flex items-center space-x-1 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-wider bg-white"
              title="Restores seed quantities"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset State Seed</span>
            </button>
          </div>

        </div>
      </footer>

    </div>
  );
}
