import React, { useState } from 'react';
import { Product, CartItem, Order, Category, OrderItem } from '../types';
import ProductIcon from './ProductIcon';
import { 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle, 
  User, 
  Mail, 
  MapPin, 
  AlertTriangle, 
  ArrowRight,
  ShoppingBag,
  X
} from 'lucide-react';

interface CustomerShopProps {
  products: Product[];
  onPlaceOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => string; // Returns orderId
}

export default function CustomerShop({ products, onPlaceOrder }: CustomerShopProps) {
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  
  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Checkout Info
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  
  // Order Success Modal
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  // Categories list
  const categories: (Category | 'All')[] = ['All', 'Produce', 'Dairy', 'Bakery', 'Meat & Seafood', 'Pantry', 'Beverages'];

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Add to cart safely
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      
      // Check already in cart amount vs stock
      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          // Can't add more than available
          return prevCart;
        }
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        return [...prevCart, { product, quantity: 1 }];
      }
    });
    
    // Automatically trigger cart open feedback
    setIsCartOpen(true);
  };

  // Update cart item quantity safely
  const handleUpdateQuantity = (productId: string, delta: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQuantity = item.quantity + delta;
          if (newQuantity <= 0) return null;
          // Don't exceed current system stock
          if (newQuantity > product.stock) return item;
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter((item): item is CartItem => item !== null);
    });
  };

  // Remove from cart
  const handleRemoveFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  // Clear cart
  const handleClearCart = () => {
    setCart([]);
  };

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const taxRate = 0.0825; // 8.25%
  const tax = subtotal * taxRate;
  const total = subtotal + tax;
  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Validation & Checkout submit
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple validation
    const errors: { [key: string]: string } = {};
    if (!customerName.trim()) errors.name = 'Customer name is required';
    if (!customerEmail.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(customerEmail)) {
      errors.email = 'Please provide a valid email';
    }
    if (!customerAddress.trim()) errors.address = 'Delivery address is required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});

    // Map cart items to OrderItems
    const orderItems: OrderItem[] = cart.map(item => ({
      productId: item.product.id,
      productName: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      unit: item.product.unit
    }));

    // Trigger order creation in parent
    const generatedId = onPlaceOrder({
      customerName,
      customerEmail,
      customerAddress,
      items: orderItems,
      subtotal,
      tax,
      total
    });

    // Clear cart & variables
    setCart([]);
    setCustomerName('');
    setCustomerEmail('');
    setCustomerAddress('');
    setConfirmedOrderId(generatedId);
  };

  return (
    <div id="customer-shop-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
      
      {/* Success Modal */}
      {confirmedOrderId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FDFCFB] rounded-none max-w-md w-full p-8 shadow-2xl border-2 border-black text-center animate-in fade-in duration-200">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-emerald-50 text-emerald-850 border border-emerald-800 mb-4">
              <CheckCircle className="h-8 w-8" />
            </div>
            <h3 className="text-3xl font-serif italic text-slate-900">Order Placed</h3>
            <p className="text-slate-600 mt-3 text-sm font-serif leading-relaxed">
              Provisions registered successfully. Your digital stock reservation has been committed to the live manager inventory logs.
            </p>
            
            <div className="my-6 bg-white p-5 border border-black text-left">
              <div className="flex justify-between text-[10px] text-slate-500 font-mono tracking-wider">
                <span>RECEIPT REF</span>
                <span>DESPATCH</span>
              </div>
              <div className="flex justify-between items-center mt-1.5 font-mono text-xs">
                <span className="font-bold text-emerald-850">{confirmedOrderId}</span>
                <span className="text-black border border-black px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-amber-50">PREPARING</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-4 font-serif italic text-center border-t border-slate-200 pt-3">
                Toggle to the <span className="font-semibold text-slate-800 not-italic uppercase tracking-wider text-[10px]">Store Manager</span> workspace tab above to fulfill this order payload.
              </p>
            </div>

            <button
              onClick={() => setConfirmedOrderId(null)}
              className="w-full bg-black hover:bg-neutral-850 text-[#FDFCFB] font-bold py-3 text-xs uppercase tracking-widest transition duration-150 rounded-none cursor-pointer"
            >
              Back to Catalog
            </button>
          </div>
        </div>
      )}

      {/* Main Catalog View */}
      <div className="lg:col-span-8 flex flex-col space-y-8">
        
        {/* Banner with modern editorial design */}
        <div className="border border-black bg-white p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center relative gap-4">
          <div className="max-w-xl">
            <span className="border border-neutral-800 text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1 bg-neutral-900 text-[#FDFCFB] rounded-none">
              Provisions Catalogue
            </span>
            <h2 className="text-3xl md:text-4xl font-serif italic font-light mt-4 tracking-tight">Farm Produce & Pantry Logistics</h2>
            <p className="text-slate-650 font-serif text-sm mt-2 leading-relaxed">
              Browse organic stock parameters. Custom carts automatically lock quantities, adjusting digital shelf thresholds instantly.
            </p>
          </div>
          <div className="hidden md:flex flex-col items-end border-l border-neutral-300 pl-6 h-16 justify-center">
            <span className="text-[10px] font-mono text-slate-400">STATUS</span>
            <span className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-widest">LIVE DESK</span>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="border border-neutral-900 bg-white p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Filter items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#FDFCFB] border border-neutral-300 rounded-none text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-black transition-all font-mono"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-black cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Categories Horizontal Scroller */}
          <div className="w-full md:w-auto overflow-x-auto flex space-x-1.5 py-1 no-scrollbar justify-start md:justify-end">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all border ${
                  selectedCategory === category
                    ? 'bg-black text-[#FDFCFB] border-black'
                    : 'bg-white text-slate-650 hover:bg-slate-50 border-neutral-250'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white p-12 text-center border border-black/10 flex flex-col items-center justify-center">
            <div className="h-12 w-12 text-slate-350 flex items-center justify-center mb-3">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h4 className="text-base font-serif italic text-slate-800">No provisions matched</h4>
            <p className="text-xs text-slate-400 font-serif mt-1">
              Try adjusting your query filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const isLowStock = product.stock > 0 && product.stock <= product.minThreshold;
              const isOutOfStock = product.stock <= 0;
              
              return (
                <div 
                  key={product.id}
                  className={`bg-white border p-5 flex flex-col justify-between transition-all duration-200 relative ${
                    isOutOfStock 
                      ? 'border-neutral-200 opacity-60' 
                      : isLowStock 
                      ? 'border-amber-400 focus-within:border-black' 
                      : 'border-neutral-900/10 hover:border-black hover:shadow-2xs focus-within:border-black'
                  }`}
                >
                  {/* Category Stamp & Stock metrics */}
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] border border-neutral-300 text-slate-600 font-mono px-2 py-0.5 uppercase tracking-wider bg-slate-50">
                      {product.category}
                    </span>
                    
                    {/* Stock status label */}
                    {isOutOfStock ? (
                      <span className="text-[9px] font-mono bg-red-50 text-red-700 border border-red-300 px-2 py-0.5 uppercase tracking-wider font-bold">
                        SOLD OUT
                      </span>
                    ) : isLowStock ? (
                      <span className="text-[9px] font-mono bg-amber-50 text-amber-800 border border-amber-300 px-2 py-0.5 uppercase tracking-wider font-bold animate-pulse">
                        LOW ({product.stock})
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono text-emerald-800 border border-emerald-250 bg-emerald-50/40 px-2 py-0.5 uppercase tracking-wider">
                        {product.stock} left
                      </span>
                    )}
                  </div>

                  {/* Core Content */}
                  <div className="flex items-center space-x-3 mb-5">
                    <div className="bg-[#FDFCFB] p-2.5 border border-neutral-200 flex-shrink-0">
                      <ProductIcon name={product.icon} className="h-7 w-7 text-neutral-800" />
                    </div>
                    <div>
                      <h3 className="font-serif italic font-medium text-slate-900 text-sm leading-tight line-clamp-1">{product.name}</h3>
                      <div className="flex items-baseline mt-1 space-x-1 font-mono">
                        <span className="text-sm font-bold text-neutral-900">${product.price.toFixed(2)}</span>
                        <span className="text-slate-400 text-[10px]">/ {product.unit}</span>
                      </div>
                    </div>
                  </div>

                  {/* Stock Bar */}
                  <div className="w-full bg-slate-100 h-1 mb-4 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-400 ${
                        isOutOfStock 
                          ? 'bg-red-400' 
                          : isLowStock 
                          ? 'bg-amber-400 font-bold' 
                          : 'bg-neutral-850'
                      }`}
                      style={{ width: `${Math.min(100, (product.stock / Math.max(1, product.minThreshold * 2.5)) * 100)}%` }}
                    ></div>
                  </div>

                  {/* Action button */}
                  <div>
                    {isOutOfStock ? (
                      <button
                        disabled
                        className="w-full bg-slate-50 text-slate-400 font-mono uppercase tracking-wider py-2 text-[10px] cursor-not-allowed border border-neutral-200"
                      >
                        Out of Stock
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAddToCart(product)}
                        className={`w-full font-mono uppercase tracking-widest py-2 text-[10px] font-bold transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer border ${
                          isLowStock 
                            ? 'bg-amber-550 border-amber-550 hover:bg-amber-600 text-white' 
                            : 'bg-white border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white'
                        }`}
                      >
                        <ShoppingCart className="h-3 w-3" />
                        <span>Add Order Item</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart Column / Right Panel - Styled as a fine shop slip/receipt layout */}
      <div className="lg:col-span-4 flex flex-col space-y-4">
        <div id="cart-panel" className="bg-white border-2 border-black shadow-none p-6 sticky top-24 flex flex-col justify-between max-h-[calc(100vh-140px)] overflow-hidden">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-black flex-shrink-0">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <ShoppingCart className="h-5 w-5 text-neutral-800" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-black text-[#FDFCFB] text-[8px] font-bold h-4 w-4 rounded-none flex items-center justify-center font-mono">
                    {cartItemsCount}
                  </span>
                )}
              </div>
              <h3 className="font-serif italic font-bold text-slate-900 text-lg">Provisions Slip</h3>
            </div>
            
            {cart.length > 0 && (
              <button 
                onClick={handleClearCart}
                className="text-[10px] font-mono text-red-650 hover:text-red-800 font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1 bg-red-50/50 border border-red-200 px-2 py-1"
              >
                <Trash2 className="h-3 w-3" />
                <span>Empty</span>
              </button>
            )}
          </div>

          {/* Cart items list - Receipt Styled */}
          <div className="flex-grow overflow-y-auto py-4 space-y-3.5 no-scrollbar max-h-[220px] lg:max-h-[260px]">
            {cart.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center justify-center font-serif italic text-slate-450">
                <div className="h-10 w-10 text-slate-300 flex items-center justify-center mb-2">
                  <ShoppingCart className="h-5 w-5 text-neutral-400" />
                </div>
                <p className="text-xs">Receipt queue empty.</p>
                <p className="text-[10px] text-slate-400 mt-2 font-sans not-italic pl-2 pr-2">Add goods from the catalog on the left.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="flex items-center justify-between p-2.5 rounded-none bg-[#FDFCFB] border border-neutral-200">
                  <div className="flex items-center space-x-2.5">
                    <ProductIcon name={item.product.icon} className="h-4 w-4 text-slate-650" />
                    <div>
                      <h4 className="text-xs font-serif font-bold text-slate-900 line-clamp-1">{item.product.name}</h4>
                      <p className="text-[10px] font-mono text-slate-400">
                        ${item.product.price.toFixed(2)} / {item.product.unit}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Controls */}
                    <div className="flex items-center bg-white border border-neutral-900 overflow-hidden font-mono">
                      <button
                        onClick={() => handleUpdateQuantity(item.product.id, -1)}
                        className="p-1 px-1.5 text-neutral-700 hover:bg-neutral-100 active:bg-neutral-250 cursor-pointer text-xs"
                      >
                        <Minus className="h-2.5 w-2.5" />
                      </button>
                      <span className="px-1.5 text-xs font-bold text-slate-800 min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item.product.id, 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="p-1 px-1.5 text-neutral-700 hover:bg-neutral-100 active:bg-neutral-250 cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed text-xs"
                      >
                        <Plus className="h-2.5 w-2.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveFromCart(item.product.id)}
                      className="text-slate-400 hover:text-neutral-900 p-1 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pricing Summary */}
          {cart.length > 0 && (
            <div className="pt-4 border-t border-black/15 space-y-2 flex-shrink-0 font-mono text-xs">
              <div className="flex justify-between text-slate-500">
                <span>SUBTOTAL</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>LOCAL TAX (8.25%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-dashed border-neutral-300">
                <span>PAY TOTAL</span>
                <span className="text-emerald-850 font-extrabold">${total.toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Checkout Form */}
          {cart.length > 0 && (
            <form onSubmit={handleCheckout} className="mt-4 pt-4 border-t border-black/20 space-y-3 flex-shrink-0">
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#1A1A1A] border-b border-neutral-200 pb-1.5">Customer Delivery Slate</h4>
              
              {/* Name */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                  <User className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Recipient Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={`w-full pl-8 pr-2 py-2 bg-[#FDFCFB] border rounded-none text-xs placeholder-slate-400 focus:outline-none focus:border-black font-mono ${
                    formErrors.name ? 'border-red-500' : 'border-neutral-300'
                  }`}
                />
                {formErrors.name && <span className="text-[9px] text-red-650 font-mono block mt-0.5">{formErrors.name}</span>}
              </div>

              {/* Email */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <input
                  type="email"
                  placeholder="Billing Email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className={`w-full pl-8 pr-2 py-2 bg-[#FDFCFB] border rounded-none text-xs placeholder-slate-400 focus:outline-none focus:border-black font-mono ${
                    formErrors.email ? 'border-red-500' : 'border-neutral-300'
                  }`}
                />
                {formErrors.email && <span className="text-[9px] text-red-650 font-mono block mt-0.5">{formErrors.email}</span>}
              </div>

              {/* Address */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Delivery Address"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className={`w-full pl-8 pr-2 py-2 bg-[#FDFCFB] border rounded-none text-xs placeholder-slate-400 focus:outline-none focus:border-black font-mono ${
                    formErrors.address ? 'border-red-500' : 'border-neutral-300'
                  }`}
                />
                {formErrors.address && <span className="text-[9px] text-red-650 font-mono block mt-0.5">{formErrors.address}</span>}
              </div>

              {/* Warnings if any of cart elements is nearing empty */}
              {cart.map(item => {
                const isUnderThreshold = item.product.stock <= item.product.minThreshold;
                if (isUnderThreshold) {
                  return (
                    <div key={`warn-${item.product.id}`} className="bg-amber-50 rounded-none p-2 border border-amber-300 text-[9px] text-amber-900 font-mono flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3 text-amber-600 flex-shrink-0" />
                      <span>{item.product.name} limits near depleted!</span>
                    </div>
                  );
                }
                return null;
              })}

              <button
                type="submit"
                className="w-full bg-black hover:bg-neutral-850 text-[#FDFCFB] font-bold py-2.5 text-xs uppercase tracking-widest transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer rounded-none border border-black mt-2"
              >
                <span>Commit Order Log</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}

        </div>
      </div>

    </div>
  );
}
