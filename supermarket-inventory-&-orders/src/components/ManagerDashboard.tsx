import React, { useState } from 'react';
import { Product, Order, Category, OrderStatus } from '../types';
import ProductIcon from './ProductIcon';
import {
  Layers,
  ClipboardList,
  AlertTriangle,
  Package,
  Plus,
  Edit2,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  Search,
  TrendingUp,
  RotateCcw,
  FileSpreadsheet,
  AlertCircle,
  Check,
  X,
  Sparkles,
  Trash2
} from 'lucide-react';

interface ManagerDashboardProps {
  products: Product[];
  orders: Order[];
  onRestock: (productId: string, amount: number) => void;
  onUpdateProduct: (productId: string, updatedFields: Partial<Product>) => void;
  onCreateProduct: (newProduct: Omit<Product, 'id'>) => void;
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  onDeleteProduct: (productId: string) => void;
}

export default function ManagerDashboard({
  products,
  orders,
  onRestock,
  onUpdateProduct,
  onCreateProduct,
  onUpdateOrderStatus,
  onDeleteProduct
}: ManagerDashboardProps) {
  
  // Dashboard Sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'orders' | 'analytics'>('inventory');
  
  // Search & Filters Inside Inventory
  const [invSearch, setInvSearch] = useState('');
  const [invCategoryFilter, setInvCategoryFilter] = useState<Category | 'All'>('All');
  const [invStockFilter, setInvStockFilter] = useState<'All' | 'Low' | 'Out'>('All');
  
  // Search & Filters Inside Orders
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'All'>('All');
  
  // Modal / Form state for Add Product
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<Category>('Produce');
  const [newProdPrice, setNewProdPrice] = useState<number>(1.99);
  const [newProdStock, setNewProdStock] = useState<number>(20);
  const [newProdMinThreshold, setNewProdMinThreshold] = useState<number>(10);
  const [newProdUnit, setNewProdUnit] = useState<string>('pcs');
  const [newProdIcon, setNewProdIcon] = useState<string>('Package');
  const [addFormError, setAddFormError] = useState('');

  // Editing state for Product
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<string>('');
  const [editStock, setEditStock] = useState<string>('');
  const [editMinThreshold, setEditMinThreshold] = useState<string>('');

  // Sample quick icons for new products
  const availableIcons = ['Apple', 'Carrot', 'Leaf', 'Banana', 'Milk', 'Cheese', 'Egg', 'Wheat', 'Croissant', 'Cookie', 'Fish', 'Beef', 'Utensils', 'Container', 'Soup', 'Coffee', 'Sparkles', 'CupSoda', 'Package'];

  // Categories
  const categories: Category[] = ['Produce', 'Dairy', 'Bakery', 'Meat & Seafood', 'Pantry', 'Beverages'];

  // Handle Add Product submit
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) {
      setAddFormError('Please enter a product name');
      return;
    }
    if (newProdPrice <= 0 || newProdStock < 0 || newProdMinThreshold < 0) {
      setAddFormError('Values must be positive numbers');
      return;
    }

    onCreateProduct({
      name: newProdName,
      category: newProdCategory,
      price: newProdPrice,
      stock: newProdStock,
      minThreshold: newProdMinThreshold,
      unit: newProdUnit,
      icon: newProdIcon
    });

    // Reset Form
    setNewProdName('');
    setNewProdPrice(1.99);
    setNewProdStock(20);
    setNewProdMinThreshold(10);
    setNewProdUnit('pcs');
    setNewProdIcon('Package');
    setAddFormError('');
    setIsAddOpen(false);
  };

  // Turn on edit mode for a row
  const startEditing = (p: Product) => {
    setEditingProductId(p.id);
    setEditPrice(p.price.toString());
    setEditStock(p.stock.toString());
    setEditMinThreshold(p.minThreshold.toString());
  };

  // Save edit mode
  const saveEditing = (id: string) => {
    const numPrice = parseFloat(editPrice);
    const numStock = parseInt(editStock, 10);
    const numMin = parseInt(editMinThreshold, 10);

    if (isNaN(numPrice) || isNaN(numStock) || isNaN(numMin) || numPrice <= 0 || numStock < 0 || numMin < 0) {
      alert('Please provide valid positive numbers');
      return;
    }

    onUpdateProduct(id, {
      price: numPrice,
      stock: numStock,
      minThreshold: numMin
    });

    setEditingProductId(null);
  };

  // Filter products for Inventory Manager
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(invSearch.toLowerCase());
    const matchesCategory = invCategoryFilter === 'All' || product.category === invCategoryFilter;
    
    let matchesStock = true;
    if (invStockFilter === 'Low') {
      matchesStock = product.stock > 0 && product.stock <= product.minThreshold;
    } else if (invStockFilter === 'Out') {
      matchesStock = product.stock === 0;
    }

    return matchesSearch && matchesCategory && matchesStock;
  });

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(orderSearch.toLowerCase()) || 
      order.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(orderSearch.toLowerCase());
    
    const matchesStatus = orderStatusFilter === 'All' || order.status === orderStatusFilter;

    return matchesSearch && matchesStatus;
  }).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Newest first

  // Analytics helper metrics
  const completedOrders = orders.filter(o => o.status === 'Completed');
  const totalRevenue = completedOrders.reduce((acc, o) => acc + o.total, 0);
  const lowStockItems = products.filter(p => p.stock > 0 && p.stock <= p.minThreshold);
  const outOfStockItems = products.filter(p => p.stock === 0);
  const fulfillmentRate = orders.length > 0 
    ? ((completedOrders.length / orders.filter(o => o.status !== 'Cancelled').length) * 10).toFixed(0) // adjusted rating
    : '0';

  // Get status badge colors
  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Pending':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Preparing':
        return 'bg-amber-100 text-amber-850 border-amber-200';
      case 'Out for Delivery':
        return 'bg-purple-105 text-purple-800 border-purple-200';
      case 'Completed':
        return 'bg-emerald-100 text-emerald-850 border-emerald-250';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div id="manager-dashboard-container" className="flex flex-col space-y-8">
      
      {/* Sub tabs header */}
      <div className="flex flex-col md:flex-row md:items-stretch md:justify-between border-b border-black pb-0.5 space-y-4 md:space-y-0">
        <div className="flex border border-black p-0.5 bg-white self-start">
          <button
            onClick={() => setActiveSubTab('inventory')}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition cursor-pointer border-r border-black/20 ${
              activeSubTab === 'inventory'
                ? 'bg-black text-white border-black'
                : 'text-black/60 hover:text-black hover:bg-slate-50'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Shelves ({products.length})</span>
            {lowStockItems.length + outOfStockItems.length > 0 && (
              <span className="bg-red-650 text-white text-[10px] font-mono px-1.5 py-0.2 ml-1">
                {lowStockItems.length + outOfStockItems.length}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition cursor-pointer border-r border-black/20 ${
              activeSubTab === 'orders'
                ? 'bg-black text-white border-black'
                : 'text-black/60 hover:text-black hover:bg-slate-50'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>Fulfillment Logs ({orders.length})</span>
            {orders.filter(o => o.status === 'Pending').length > 0 && (
              <span className="bg-emerald-850 text-white text-[10px] font-mono px-1.5 py-0.2 ml-1">
                {orders.filter(o => o.status === 'Pending').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition cursor-pointer ${
              activeSubTab === 'analytics'
                ? 'bg-black text-white'
                : 'text-black/60 hover:text-black hover:bg-slate-50'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Yield Matrix</span>
          </button>
        </div>

        {activeSubTab === 'inventory' && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="bg-white border-2 border-black hover:bg-black hover:text-[#FDFCFB] text-black px-5 py-2 text-xs font-bold uppercase tracking-widest flex items-center justify-center space-x-1 shadow-none cursor-pointer duration-155 self-end"
          >
            <Plus className="h-4 w-4" />
            <span>Enlist Item</span>
          </button>
        )}
      </div>

      {/* RENDER VIEW: STOCK INVENTORY */}
      {activeSubTab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-200">
          
          {/* Add Product Dialog Backdrop */}
          {isAddOpen && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <form 
                onSubmit={handleAddProduct} 
                className="bg-[#FDFCFB] rounded-none max-w-lg w-full p-8 shadow-2xl border-2 border-black flex flex-col space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in duration-200"
              >
                <div className="flex justify-between items-center border-b border-black pb-3">
                  <h3 className="text-2xl font-serif italic text-slate-900">Enlist Provision Item</h3>
                  <button 
                    type="button" 
                    onClick={() => setIsAddOpen(false)} 
                    className="p-1 hover:bg-slate-100 text-slate-500 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {addFormError && (
                  <div className="p-3 bg-red-50 border border-red-350 text-xs text-red-850 flex items-center gap-2 font-mono">
                    <AlertCircle className="h-4 w-4" />
                    <span>{addFormError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-600 block">Product Brand Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Organic Swiss Cheese"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-350 rounded-none text-xs bg-white focus:outline-none focus:border-black font-mono"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-600 block">Department Category</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value as Category)}
                      className="w-full px-3 py-2 border border-neutral-350 rounded-none text-xs bg-white focus:outline-none focus:border-black font-mono cursor-pointer"
                    >
                      {categories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Unit */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-600 block">Stock Unit</label>
                    <select
                      value={newProdUnit}
                      onChange={(e) => setNewProdUnit(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-350 rounded-none text-xs bg-white focus:outline-none focus:border-black font-mono cursor-pointer"
                    >
                      <option value="pcs">pcs (Pieces)</option>
                      <option value="kg">kg (Kilograms)</option>
                      <option value="pack">pack (Packages)</option>
                      <option value="bottle">bottle (Bottles)</option>
                      <option value="can">can (Cans)</option>
                    </select>
                  </div>

                  {/* Price */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-600 block">Unit Retail Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-neutral-350 rounded-none text-xs bg-white focus:outline-none focus:border-black font-mono"
                    />
                  </div>

                  {/* Initial Stock */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-600 block">Initial Stock Level</label>
                    <input
                      type="number"
                      min="0"
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3 py-2 border border-neutral-350 rounded-none text-xs bg-white focus:outline-none focus:border-black font-mono"
                    />
                  </div>

                  {/* Threshold */}
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-600 block">
                      Min Alert Threshold (Safety Line)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newProdMinThreshold}
                      onChange={(e) => setNewProdMinThreshold(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3 py-2 border border-neutral-350 rounded-none text-xs bg-white focus:outline-none focus:border-black font-mono"
                    />
                  </div>

                  {/* Icon Selector */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-600 block block">Visual Shelf Icon</label>
                    <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 p-3 bg-white border border-neutral-305 max-h-[140px] overflow-y-auto">
                      {availableIcons.map((ic) => (
                        <button
                          key={ic}
                          type="button"
                          onClick={() => setNewProdIcon(ic)}
                          className={`p-2 rounded-none flex items-center justify-center border transition cursor-pointer ${
                            newProdIcon === ic
                              ? 'bg-neutral-900 border-neutral-900 text-white'
                              : 'bg-white border-neutral-250 hover:border-black text-neutral-800'
                          }`}
                        >
                          <ProductIcon name={ic} className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t border-black/10 text-xs">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-705 font-mono uppercase tracking-wider rounded-none cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black hover:bg-neutral-850 text-white font-mono uppercase tracking-wider rounded-none cursor-pointer"
                  >
                    Add to Inventory
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Left panel filters & Low stock items */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Direct Warning Sidebar */}
            <div className="bg-white border border-black p-5">
              <h3 className="font-serif italic font-bold text-slate-900 text-lg flex items-center space-x-2 border-b border-black pb-3">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-550" />
                <span>Restock Docket</span>
              </h3>

              <div className="divide-y divide-black/10 mt-2 max-h-[460px] overflow-y-auto no-scrollbar space-y-3 pt-2">
                {lowStockItems.length === 0 && outOfStockItems.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 font-serif italic">
                    <CheckCircle className="h-6 w-6 text-neutral-900 mx-auto mb-2" />
                    <p className="text-xs">Shelves Are Healthy</p>
                    <p className="text-[10px] font-sans not-italic text-slate-400 mt-1">No products currently run under limits.</p>
                  </div>
                ) : (
                  <>
                    {/* Out of stock items first */}
                    {outOfStockItems.map(p => (
                      <div key={`side-${p.id}`} className="flex items-center justify-between py-1.5 border-b border-black/5 pb-2">
                        <div className="flex items-center space-x-2">
                          <ProductIcon name={p.icon} className="h-4 w-4 text-red-600" />
                          <div className="leading-tight">
                            <span className="text-xs font-serif font-bold text-slate-800 line-clamp-1">{p.name}</span>
                            <span className="text-[9px] font-mono bg-red-100 text-red-800 border border-red-300 px-1.5 rounded-none font-extrabold uppercase tracking-wide">
                              EMPTY SHELF
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => onRestock(p.id, 50)}
                          className="bg-black hover:bg-neutral-800 text-[#FDFCFB] font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-1 border border-black cursor-pointer transition"
                        >
                          +50
                        </button>
                      </div>
                    ))}
                    {/* Low stock items */}
                    {lowStockItems.map(p => (
                      <div key={`side-${p.id}`} className="flex items-center justify-between py-1.5 border-b border-black/5 pb-2">
                        <div className="flex items-center space-x-2">
                          <ProductIcon name={p.icon} className="h-4 w-4 text-amber-600" />
                          <div className="leading-tight">
                            <span className="text-xs font-serif font-bold text-slate-800 line-clamp-1">{p.name}</span>
                            <span className="text-[9px] font-mono text-amber-800 border border-amber-300 bg-amber-50 px-1.5 rounded-none uppercase">
                              Low: {p.stock} left
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => onRestock(p.id, 25)}
                          className="bg-white hover:bg-neutral-100 text-black border border-black font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-1 cursor-pointer transition"
                        >
                          +25
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
            
            {/* Quick guide */}
            <div className="border border-neutral-300 bg-white p-4 text-[11px] font-serif text-slate-600 leading-relaxed italic">
              <span className="font-sans not-italic font-bold uppercase tracking-wider text-[10px] text-neutral-855 block mb-1">💡 SHELF THRESHOLDS</span>
              Safety bounds generate triggers when client checkouts deplete catalog stock. Click Edit markers in table rows to modify bounds or retail quotes inline.
            </div>
          </div>

          {/* Right panel Core Grid */}
          <div className="lg:col-span-9 space-y-4">
            {/* Filter Ribbons */}
            <div className="bg-white p-4 border border-black flex flex-col md:flex-row gap-4 items-center justify-between">
              
              <div className="relative w-full md:w-64">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-neutral-500">
                  <Search className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Filter table rows..."
                  value={invSearch}
                  onChange={(e) => setInvSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-[#FDFCFB] border border-neutral-300 rounded-none text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-black font-mono"
                />
              </div>

              <div className="flex items-center space-x-2 self-stretch md:self-auto overflow-x-auto justify-start no-scrollbar font-mono text-xs">
                
                {/* Category Selector */}
                <select
                  value={invCategoryFilter}
                  onChange={(e) => setInvCategoryFilter(e.target.value as Category | 'All')}
                  className="bg-white border border-neutral-300 px-3 py-1.5 rounded-none text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {/* Status Selector */}
                <select
                  value={invStockFilter}
                  onChange={(e) => setInvStockFilter(e.target.value as 'All' | 'Low' | 'Out')}
                  className="bg-white border border-neutral-300 px-3 py-1.5 rounded-none text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <option value="All">All Stock Levels</option>
                  <option value="Low">Under Threshold</option>
                  <option value="Out">Out of Stocks</option>
                </select>
                
              </div>
            </div>

            {/* Inventory table */}
            <div className="bg-white border border-black overflow-hidden shadow-none">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-neutral-800 border-collapse">
                  <thead className="text-[10px] text-slate-500 uppercase font-mono bg-[#FDFCFB] border-b border-black/80">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-bold tracking-wider">Product</th>
                      <th scope="col" className="px-4 py-3 font-bold tracking-wider">Category</th>
                      <th scope="col" className="px-4 py-3 font-bold tracking-wider">Stock Status</th>
                      <th scope="col" className="px-4 py-3 font-bold tracking-wider text-right">Price</th>
                      <th scope="col" className="px-4 py-3 font-bold tracking-wider text-center">Safety Line</th>
                      <th scope="col" className="px-4 py-3 font-bold tracking-wider text-right">Fills</th>
                      <th scope="col" className="px-4 py-3 font-bold tracking-wider text-center">Amend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-slate-400 font-serif italic">
                          <Package className="h-8 w-18 text-slate-300 mx-auto mb-2" />
                          <span>No products match current filters.</span>
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                        const isEditing = editingProductId === p.id;
                        const isLow = p.stock > 0 && p.stock <= p.minThreshold;
                        const isOut = p.stock === 0;

                        return (
                          <tr key={p.id} className="hover:bg-slate-50/50 transition duration-150">
                            
                            {/* Product Name */}
                            <td className="px-4 py-4 font-serif text-slate-900">
                              <div className="flex items-center space-x-2.5">
                                <ProductIcon name={p.icon} className="h-4.5 w-4.5 text-neutral-800" />
                                <div>
                                  <span className="font-bold block leading-snug">{p.name}</span>
                                  <span className="text-[9px] text-slate-400 font-mono tracking-tighter uppercase">{p.id}</span>
                                </div>
                              </div>
                            </td>

                            {/* Category */}
                            <td className="px-4 py-4">
                              <span className="px-2 py-0.5 border border-slate-300 bg-slate-50 text-slate-600 rounded-none text-[9px] uppercase font-mono font-bold tracking-wider">
                                {p.category}
                              </span>
                            </td>

                            {/* Stock level */}
                            <td className="px-4 py-4">
                              {isEditing ? (
                                <input
                                  type="number"
                                  value={editStock}
                                  onChange={(e) => setEditStock(e.target.value)}
                                  className="w-16 px-1.5 py-1 border border-black text-xs font-mono"
                                />
                              ) : (
                                <div className="space-y-1">
                                  <div className="flex items-center space-x-1.5 font-mono">
                                    <span className={`font-bold text-xs ${isOut ? 'text-red-650' : isLow ? 'text-amber-600' : 'text-slate-900'}`}>
                                      {p.stock}
                                    </span>
                                    <span className="text-[9px] text-slate-400 font-mono text-left lowercase">
                                      {p.unit}
                                    </span>
                                  </div>
                                  
                                  {/* Stock bar mini */}
                                  <div className="w-16 h-1 bg-slate-100 overflow-hidden">
                                    <div 
                                      className={`h-full ${isOut ? 'bg-red-400' : isLow ? 'bg-amber-400 font-bold' : 'bg-neutral-800'}`}
                                      style={{ width: `${Math.min(100, (p.stock / Math.max(1, p.minThreshold * 2.5)) * 100)}%` }}
                                    ></div>
                                  </div>
                                </div>
                              )}
                            </td>

                            {/* Retail Price */}
                            <td className="px-4 py-4 text-right font-mono font-bold text-slate-900">
                              {isEditing ? (
                                <div className="flex items-center justify-end font-mono">
                                  <span className="text-slate-400 mr-0.5">$</span>
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={editPrice}
                                    onChange={(e) => setEditPrice(e.target.value)}
                                    className="w-16 px-1 py-1 border border-black text-right text-xs"
                                  />
                                </div>
                              ) : (
                                <span>${p.price.toFixed(2)}</span>
                              )}
                            </td>

                            {/* Safety Threshold */}
                            <td className="px-4 py-4 text-center">
                              {isEditing ? (
                                <input
                                  type="number"
                                  value={editMinThreshold}
                                  onChange={(e) => setEditMinThreshold(e.target.value)}
                                  className="w-14 px-1 py-1 border border-black text-xs text-center font-mono"
                                />
                              ) : (
                                <span className="font-mono text-[10px] bg-[#FDFCFB] border border-black/10 text-slate-500 px-2 py-0.5 uppercase">
                                  {p.minThreshold} {p.unit}
                                </span>
                              )}
                            </td>

                            {/* Restock Actions */}
                            <td className="px-4 py-4 text-right">
                              <div className="flex justify-end space-x-1 font-mono text-[9px]">
                                <button
                                  onClick={() => onRestock(p.id, 10)}
                                  className="bg-white hover:bg-black hover:text-[#FDFCFB] border border-black text-black font-bold px-2.5 py-1 text-[9px] cursor-pointer"
                                >
                                  +10
                                </button>
                                <button
                                  onClick={() => onRestock(p.id, 50)}
                                  className="bg-white hover:bg-black hover:text-[#FDFCFB] border border-black text-black font-bold px-2.5 py-1 text-[9px] cursor-pointer"
                                  title={`Refill stock by 50 ${p.unit}`}
                                >
                                  +50
                                </button>
                              </div>
                            </td>

                            {/* Options */}
                            <td className="px-4 py-4 text-center">
                              <div className="flex items-center justify-center space-x-2">
                                {isEditing ? (
                                  <>
                                    <button
                                      onClick={() => saveEditing(p.id)}
                                      className="p-1 text-emerald-850 hover:bg-emerald-50 rounded-none cursor-pointer border border-emerald-800 bg-emerald-50/20"
                                      title="Save Edits"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => setEditingProductId(null)}
                                      className="p-1 text-slate-550 hover:bg-slate-100 rounded-none cursor-pointer border border-slate-355"
                                      title="Cancel Edits"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      onClick={() => startEditing(p)}
                                      className="p-1 text-slate-600 hover:text-black hover:bg-slate-50 border border-slate-300 rounded-none cursor-pointer"
                                      title="Edit Price & Stock"
                                    >
                                      <Edit2 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (confirm(`Are you sure you want to delete ${p.name}?`)) {
                                          onDeleteProduct(p.id);
                                        }
                                      }}
                                      className="p-1 text-red-600 hover:text-red-950 hover:bg-red-50 border border-red-300 rounded-none cursor-pointer"
                                      title="Delete Product"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>

                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* RENDER VIEW: CUSTOMER ORDERS MANAGEMENT */}
      {activeSubTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Order Filter bar */}
          <div className="bg-white p-4 border border-black flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-80">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-neutral-500">
                <Search className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search Client ID, Name..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-[#FDFCFB] border border-neutral-300 text-xs text-neutral-800 placeholder-neutral-450 focus:outline-none focus:border-black font-mono rounded-none"
              />
            </div>

            <div className="flex items-center space-x-2 font-mono text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wide text-[10px]">Filter Status:</span>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value as OrderStatus | 'All')}
                className="bg-white border border-neutral-300 px-3 py-1 rounded-none text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <option value="All">All Placed Orders</option>
                <option value="Pending">Pending Queue</option>
                <option value="Preparing">Preparing in Store</option>
                <option value="Out for Delivery">In Transit</option>
                <option value="Completed">Completed / Delivered</option>
                <option value="Cancelled">Cancelled (Refunded)</option>
              </select>
            </div>
          </div>

          {/* Orders Listing */}
          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-dashed border-black/40 p-12 text-center font-serif italic text-slate-500">
              <ClipboardList className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <h4 className="font-bold">No orders logged.</h4>
              <p className="text-xs not-italic font-sans mt-2">
                Open the Browse Catalog view and post a customer slip to simulate flow.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrders.map((order) => {
                const orderDate = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' });
                
                return (
                  <div key={order.id} className="bg-white border border-black p-5 flex flex-col justify-between relative hover:shadow-2xs duration-150">
                    
                    {/* Invoice ID & Status */}
                    <div className="flex justify-between items-center pb-3 border-b border-black/10 mb-4 font-mono">
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">{order.id}</span>
                        <span className="text-[9px] text-slate-400">{orderDate}</span>
                      </div>
                      <span className={`text-[9px] uppercase font-bold px-2 py-0.5 border ${getStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div className="space-y-1.5 text-xs mb-4 font-serif">
                      <div className="flex justify-between">
                        <span className="text-slate-500 italic">Deliver to:</span>
                        <span className="font-bold text-slate-900">{order.customerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 italic">Invoice Post:</span>
                        <span className="text-slate-700 truncate max-w-[150px] font-mono font-bold text-[11px]">{order.customerEmail}</span>
                      </div>
                      <div className="text-[11px] pt-1 leading-tight block font-sans">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Destined Terminal:</span>
                        <p className="bg-[#FDFCFB] p-2 border border-neutral-200 font-mono text-[10px] text-slate-750">{order.customerAddress}</p>
                      </div>
                    </div>

                    {/* Purchases list */}
                    <div className="bg-[#FDFCFB] p-3 border border-neutral-200 flex-grow mb-4 text-xs">
                      <span className="text-[9px] uppercase tracking-widest font-bold text-neutral-450 block mb-2 font-mono">
                        Consigned Quantities ({order.items.reduce((acc, i) => acc + i.quantity, 0)})
                      </span>
                      <div className="space-y-1.5 max-h-[110px] overflow-y-auto no-scrollbar font-mono text-[11px]">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-neutral-805">
                            <span className="truncate max-w-[170px] font-medium">{item.productName}</span>
                            <span>
                              {item.quantity} {item.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between pt-2.5 mt-2 border-t border-black/10 border-dashed font-mono font-bold text-slate-900 text-xs">
                        <span>BILLABLE TOTAL</span>
                        <span className="text-emerald-850 font-extrabold">${order.total.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Order Controls */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono font-bold text-neutral-400 block uppercase tracking-wider">
                        Aisle Step Controls
                      </span>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono text-[10px]">
                        {order.status === 'Pending' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Preparing')}
                            className="bg-amber-50 border border-amber-400 text-amber-900 hover:bg-neutral-900 hover:text-white px-2.5 py-2 font-bold flex items-center justify-center space-x-1 outline-none text-center cursor-pointer col-span-2 uppercase tracking-wide transition"
                          >
                            <Clock className="h-3 w-3" />
                            <span>Prepare Order Payload</span>
                          </button>
                        )}
                        
                        {order.status === 'Preparing' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Out for Delivery')}
                            className="bg-indigo-50 border border-indigo-400 text-indigo-900 hover:bg-neutral-900 hover:text-white px-2.5 py-2 font-bold flex items-center justify-center space-x-1 outline-none text-center cursor-pointer col-span-2 uppercase tracking-wide transition"
                          >
                            <Truck className="h-3 w-3" />
                            <span>Ship with Courier</span>
                          </button>
                        )}

                        {order.status === 'Out for Delivery' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Completed')}
                            className="bg-emerald-850 text-white hover:bg-black px-2.5 py-2 font-bold flex items-center justify-center space-x-1 outline-none text-center cursor-pointer col-span-2 uppercase tracking-wide transition"
                          >
                            <CheckCircle className="h-3 w-3" />
                            <span>Mark Delivered</span>
                          </button>
                        )}

                        {order.status !== 'Completed' && order.status !== 'Cancelled' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Cancelled')}
                            className="bg-white hover:bg-red-600 hover:text-white border border-red-300 text-red-700 px-2 py-1.5 font-bold flex items-center justify-center space-x-1 outline-none text-center cursor-pointer col-span-2 uppercase tracking-wide transition"
                            title="Cancel order and immediately refund all stock counters"
                          >
                            <XCircle className="h-3 w-3" />
                            <span>Cancel Stock payload</span>
                          </button>
                        )}

                        {(order.status === 'Completed' || order.status === 'Cancelled') && (
                          <div className="border border-neutral-300 bg-[#FDFCFB] text-slate-450 px-2 py-2 text-[10px] text-center col-span-2 italic font-serif">
                            Receipt closed. Metrics synchronized.
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* RENDER VIEW: ANALYTICS SUMMARY */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          {/* Top Row Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Net Revenue */}
            <div className="bg-white p-5 border border-black">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-slate-450 uppercase block">Store Net Yield</span>
                  <h3 className="text-3xl font-serif italic font-bold mt-1.5 text-slate-900">${totalRevenue.toFixed(2)}</h3>
                  <span className="text-[10px] text-emerald-800 font-mono mt-1 block font-bold">Fulfill Completed</span>
                </div>
                <div className="p-2 border border-black bg-[#FDFCFB] text-slate-800">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Total Orders Placed */}
            <div className="bg-white p-5 border border-black">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-slate-450 uppercase block">Registered Slips</span>
                  <h3 className="text-3xl font-serif italic font-bold mt-1.5 text-slate-900">{orders.length}</h3>
                  <span className="text-[10px] text-slate-550 font-mono mt-1 block">
                    {orders.filter(o => o.status === 'Pending').length} pending / {orders.filter(o => o.status === 'Cancelled').length} void
                  </span>
                </div>
                <div className="p-2 border border-black bg-[#FDFCFB] text-slate-800">
                  <ClipboardList className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Low stock indicators */}
            <div className="bg-white p-5 border border-black">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-slate-450 uppercase block">Under Thresholds</span>
                  <h3 className="text-3xl font-serif italic font-bold mt-1.5 text-red-755">
                    {lowStockItems.length + outOfStockItems.length}
                  </h3>
                  <span className="text-[10px] text-amber-800 font-mono mt-1 block uppercase font-bold tracking-tight">
                    {outOfStockItems.length} empty shelves
                  </span>
                </div>
                <div className="p-2 border border-black bg-[#FDFCFB] text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Simulated order rate */}
            <div className="bg-white p-5 border border-black">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-slate-450 uppercase block">Dispatch Score</span>
                  <h3 className="text-3xl font-serif italic font-bold mt-1.5 text-slate-900">{fulfillmentRate}/10</h3>
                  <span className="text-[10px] font-mono text-slate-450 mt-1 block uppercase">Active Fulfillment</span>
                </div>
                <div className="p-2 border border-black bg-[#FDFCFB] text-slate-850">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Category Stock Levels Distribution */}
            <div className="lg:col-span-7 bg-white p-6 border border-black">
              <h4 className="font-serif italic text-lg text-slate-900 mb-6 font-bold">Category Allocation Matrix</h4>
              
              <div className="space-y-5">
                {categories.map(category => {
                  const catProducts = products.filter(p => p.category === category);
                  const totalStock = catProducts.reduce((acc, p) => acc + p.stock, 0);
                  const lowCount = catProducts.filter(p => p.stock <= p.minThreshold).length;
                  const value = catProducts.reduce((acc, p) => acc + (p.price * p.stock), 0);
                  
                  // Compute ratio for custom bar
                  const totalStoreStock = Math.max(1, products.reduce((acc, p) => acc + p.stock, 0));
                  const percentageOfStore = (totalStock / totalStoreStock) * 100;

                  return (
                    <div key={category} className="space-y-1.5 text-xs">
                      <div className="flex justify-between items-baseline text-slate-950 font-serif">
                        <span className="flex items-center gap-2 font-bold italic text-sm">
                          {category}
                          {lowCount > 0 && (
                            <span className="bg-amber-50 text-amber-850 border border-amber-300 text-[9px] px-1.5 py-0.2 font-mono uppercase tracking-wide font-extrabold ml-1">
                              {lowCount} flags
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {totalStock} units — <span className="font-bold text-slate-800">${value.toFixed(0)}</span> value
                        </span>
                      </div>
                      
                      <div className="w-full h-3 bg-slate-100 flex rounded-none border border-neutral-200">
                        <div 
                          className="h-full bg-neutral-900 transition-all" 
                          style={{ width: `${Math.max(4, percentageOfStore)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actionable Insights */}
            <div className="lg:col-span-5 bg-white p-6 border border-black space-y-5">
              <h4 className="font-serif italic text-lg text-slate-900 font-bold">Logistics Directives</h4>

              <div className="space-y-4 font-serif">
                {outOfStockItems.length > 0 && (
                  <div className="p-4 bg-red-50/40 border border-red-350 text-xs space-y-1 rounded-none">
                    <span className="font-sans not-italic font-bold text-red-800 flex items-center gap-1.5 text-[10px] uppercase tracking-wider">
                      <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                      Immediate Deficit ({outOfStockItems.length} Products)
                    </span>
                    <p className="text-slate-700 leading-relaxed font-serif italic text-[12px] pt-1">
                      Customers will suffer catalog bounces. Deploy instant restocking batches inside the <strong>Restock Docket</strong> list panel.
                    </p>
                  </div>
                )}

                {lowStockItems.length > 0 && (
                  <div className="p-4 bg-amber-50/40 border border-amber-350 text-xs space-y-1 rounded-none">
                    <span className="font-sans not-italic font-bold text-amber-900 flex items-center gap-1.5 text-[10px] uppercase tracking-wider">
                      <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                      Threshold Warnings ({lowStockItems.length} Products)
                    </span>
                    <p className="text-slate-700 leading-relaxed italic text-[12px] pt-1">
                      Shortages on items like {lowStockItems.slice(0,2).map(p => p.name).join(', ')} require fast logistics queues. Reorder items to prevent empty counters.
                    </p>
                  </div>
                )}

                <div className="p-4 bg-[#FDFCFB] border border-neutral-300 text-xs space-y-1 rounded-none">
                  <span className="font-sans not-italic font-bold text-slate-800 flex items-center gap-1.5 text-[10px] uppercase tracking-wider">
                    <CheckCircle className="h-4 w-4 text-slate-600 flex-shrink-0" />
                    Incoming Fulfillment Queue
                  </span>
                  <p className="text-slate-650 leading-relaxed italic text-[12px] pt-1">
                    Process slips dynamically: shift pending items to Preparing status, print delivery routes, and mark completed steps to clear metrics log.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
