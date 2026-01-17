import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Plus, Search, Download, Edit2, Trash2, 
  ArrowRightLeft, Database, AlertCircle, 
  Calendar, UserCheck, ArrowLeft,
  X, ShoppingBag, History
} from 'lucide-react';
import { useStore } from '../store';
import { Product, Transaction } from '../types';

const MasterProducts: React.FC = () => {
  const { masterProducts, setMasterProducts, transactions, setTransactions, user, isLoggedIn } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  
  // Selected product ID for Ledger View
  const ledgerId = searchParams.get('ledgerId');
  const selectedProduct = useMemo(() => 
    masterProducts.find(p => p.id === ledgerId), 
    [masterProducts, ledgerId]
  );

  // --- Product Form State (Handles both Add and Edit) ---
  const [productForm, setProductForm] = useState({
    name: '',
    category: '',
    unit: 'pcs',
    initialQuantity: 0,
    purchasePrice: 0,
    minStock: 5
  });

  const handleOpenAddForm = () => {
    setEditingProductId(null);
    setProductForm({ name: '', category: '', unit: 'pcs', initialQuantity: 0, purchasePrice: 0, minStock: 5 });
    setShowForm(true);
  };

  const handleOpenEditForm = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name,
      category: p.category,
      unit: p.unit,
      initialQuantity: p.quantity,
      purchasePrice: p.purchasePrice,
      minStock: p.minStock
    });
    setShowForm(true);
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("দয়া করে লগইন করুন।");

    if (editingProductId) {
      // Edit Mode
      setMasterProducts(masterProducts.map(p => 
        p.id === editingProductId 
        ? { 
            ...p, 
            name: productForm.name, 
            category: productForm.category, 
            unit: productForm.unit, 
            quantity: Number(productForm.initialQuantity), 
            purchasePrice: Number(productForm.purchasePrice), 
            minStock: Number(productForm.minStock) 
          } 
        : p
      ));
      alert("প্রোডাক্ট তথ্য সফলভাবে আপডেট করা হয়েছে!");
    } else {
      // Add Mode
      if (masterProducts.some(p => p.name.toLowerCase() === productForm.name.toLowerCase())) {
        alert("সতর্কতা: এই নামের প্রোডাক্ট ইতিমধ্যে ডাটাবেসে আছে!");
        return;
      }

      const newId = Math.random().toString(36).substr(2, 9);
      const newProduct: Product = {
        id: newId,
        code: `MST-${(masterProducts.length + 501).toString()}`,
        name: productForm.name,
        category: productForm.category,
        subCategory: '',
        unit: productForm.unit,
        quantity: Number(productForm.initialQuantity),
        purchasePrice: Number(productForm.purchasePrice),
        location: '',
        minStock: Number(productForm.minStock),
        createdAt: new Date().toISOString()
      };

      setMasterProducts([...masterProducts, newProduct]);
      
      if (newProduct.quantity > 0) {
        const initTx: Transaction = {
          id: Math.random().toString(36).substr(2, 9),
          date: new Date().toISOString().split('T')[0],
          productId: newId,
          productName: `${newProduct.name} (Master)`,
          type: 'purchase',
          quantity: newProduct.quantity,
          address: 'Initial Stock',
          processedBy: user?.name || 'Admin',
          balanceBefore: 0,
          balanceAfter: newProduct.quantity
        };
        setTransactions([initTx, ...transactions]);
      }
      alert("প্রোডাক্ট সফলভাবে যোগ করা হয়েছে!");
    }

    setShowForm(false);
    setEditingProductId(null);
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই প্রোডাক্টটি ডিলিট করতে চান? এটি ডিলিট করলে এর সকল ট্রানজেকশন হিস্ট্রি মুছে যাবে।")) {
      setMasterProducts(masterProducts.filter(p => p.id !== id));
      setTransactions(transactions.filter(t => t.productId !== id));
      alert("প্রোডাক্টটি সফলভাবে ডিলিট করা হয়েছে।");
    }
  };

  // --- Ledger Entry Form State (for specific product) ---
  const [ledgerForm, setLedgerForm] = useState({
    date: new Date().toISOString().split('T')[0],
    purchaseQuantity: 0,
    purchaseAddress: 'Central Store',
    soldPurpose: '',
    soldQuantity: 0
  });

  const handleLedgerEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn || !selectedProduct) return;

    const purchaseQty = Number(ledgerForm.purchaseQuantity) || 0;
    const soldQty = Number(ledgerForm.soldQuantity) || 0;

    if (soldQty > (selectedProduct.quantity + purchaseQty)) {
        alert("স্টক পর্যাপ্ত নয়!");
        return;
    }

    const beforeReceipts = selectedProduct.quantity;
    const balance = (beforeReceipts + purchaseQty) - soldQty;

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      date: ledgerForm.date,
      productId: selectedProduct.id,
      productName: `${selectedProduct.name} (Master)`,
      type: purchaseQty > 0 ? 'purchase' : 'sold',
      quantity: purchaseQty > 0 ? purchaseQty : soldQty,
      purpose: ledgerForm.soldPurpose,
      address: ledgerForm.purchaseAddress,
      processedBy: user?.name || 'Admin',
      balanceBefore: beforeReceipts,
      balanceAfter: balance,
      floor: ledgerForm.soldPurpose
    };

    setTransactions([newTx, ...transactions]);
    setMasterProducts(masterProducts.map(p => p.id === selectedProduct.id ? { ...p, quantity: balance } : p));
    
    setLedgerForm({
        ...ledgerForm,
        purchaseQuantity: 0,
        soldQuantity: 0,
        soldPurpose: ''
    });
    alert("লেনদেন সফলভাবে সম্পন্ন হয়েছে।");
  };

  const filteredMasterProducts = masterProducts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const productTransactions = useMemo(() => {
    return transactions
      .filter(t => t.productId === ledgerId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, ledgerId]);

  // View 1: Main Inventory List
  const InventoryListView = (
    <div className="space-y-6">
      <div className="bg-slate-900 p-8 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="p-5 bg-teal-500 rounded-3xl shadow-lg shadow-teal-500/20">
            <Database size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight">Master Inventory</h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Prime Hospital Asset Registry</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="px-5 py-3 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all border border-white/10">
            <Download size={18} /> Export (Excel/PDF)
          </button>
          {isLoggedIn && (
            <button 
              onClick={handleOpenAddForm}
              className="px-6 py-3 bg-teal-500 hover:bg-teal-400 text-white rounded-2xl font-black text-xs flex items-center gap-2 transition-all shadow-xl shadow-teal-500/20"
            >
              <Plus size={20} /> Add New Product
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm animate-in slide-in-from-top-4 duration-500 relative">
          <button type="button" onClick={() => setShowForm(false)} className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
            <X size={20}/>
          </button>
          <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest mb-6 flex items-center gap-2">
            <div className="w-2 h-2 bg-teal-500 rounded-full"></div> {editingProductId ? 'Edit Product' : 'Product Registration'}
          </h3>
          <form onSubmit={handleSubmitProduct}>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-5">
              <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Product Name</label>
                  <input required placeholder="Item name..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500/20" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
              </div>
              <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Category</label>
                  <input required placeholder="Category..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500/20" value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} />
              </div>
              <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Unit</label>
                  <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={productForm.unit} onChange={e => setProductForm({...productForm, unit: e.target.value})}>
                      <option value="pcs">Pcs</option>
                      <option value="kg">Kg</option>
                      <option value="liter">Liter</option>
                      <option value="meter">Meter</option>
                  </select>
              </div>
              <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">{editingProductId ? 'Current Stock' : 'Initial Qty'}</label>
                  <input required type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={productForm.initialQuantity} onChange={e => setProductForm({...productForm, initialQuantity: Number(e.target.value)})} />
              </div>
              <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Purchase Price</label>
                  <input required type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={productForm.purchasePrice} onChange={e => setProductForm({...productForm, purchasePrice: Number(e.target.value)})} />
              </div>
              <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Min Stock</label>
                  <input required type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={productForm.minStock} onChange={e => setProductForm({...productForm, minStock: Number(e.target.value)})} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-black text-sm hover:bg-slate-200 transition-all">Cancel</button>
              <button type="submit" className="px-8 py-3 bg-slate-900 text-white rounded-xl font-black text-sm hover:scale-105 transition-all shadow-lg shadow-slate-900/10">
                  {editingProductId ? 'Update Product' : 'Register Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 bg-slate-50/50 border-b border-slate-100">
            <div className="relative w-full max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search master assets..." 
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-teal-500/20"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="bg-slate-900 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
              <tr>
                <th className="px-8 py-5">Product Code</th>
                <th className="px-8 py-5">Products Name</th>
                <th className="px-8 py-5">Category</th>
                <th className="px-8 py-5">Stock Quantity</th>
                <th className="px-8 py-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMasterProducts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-5 font-mono text-[10px] font-black text-slate-400 group-hover:text-teal-600 transition-colors">{p.code}</td>
                  <td className="px-8 py-5 font-bold text-slate-800">{p.name}</td>
                  <td className="px-8 py-5 text-xs font-bold text-slate-500">{p.category}</td>
                  <td className={`px-8 py-5 font-black ${p.quantity <= p.minStock ? 'text-red-500' : 'text-slate-800'}`}>
                    {p.quantity} <span className="text-[10px] font-normal uppercase text-slate-400">{p.unit}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center justify-center gap-2">
                        <button 
                            onClick={() => setSearchParams({ ledgerId: p.id })}
                            className="px-4 py-2 bg-slate-100 hover:bg-teal-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all flex items-center gap-2 shadow-sm"
                            title="Sold & Purchase"
                        >
                            <ArrowRightLeft size={14}/> Sold & Purchase
                        </button>
                        {isLoggedIn && (
                            <>
                                <button 
                                  onClick={() => handleOpenEditForm(p)}
                                  className="p-2 bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white rounded-xl transition-all shadow-sm flex items-center justify-center"
                                  title="Edit Product"
                                >
                                  <Edit2 size={16}/>
                                </button>
                                <button 
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm flex items-center justify-center"
                                    title="Delete Product"
                                ><Trash2 size={16}/></button>
                            </>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMasterProducts.length === 0 && (
                <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400 italic font-medium">No products found in inventory.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // View 2: Individual Product Ledger
  const ProductLedgerView = (
    <div className="space-y-8 animate-in slide-in-from-right duration-500">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setSearchParams({})} 
          className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-black text-xs uppercase tracking-widest group"
        >
          <div className="p-2 bg-white rounded-xl border border-slate-200 group-hover:border-teal-500 transition-colors">
              <ArrowLeft size={16}/>
          </div>
          Back to Inventory
        </button>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-slate-50 transition-all">
            <Download size={14}/> Export Ledger
          </button>
        </div>
      </div>

      {selectedProduct && (
        <>
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 border-b-8 border-b-teal-500">
                <div className="flex items-center gap-6">
                    <div className="p-6 bg-slate-900 rounded-3xl text-white shadow-xl shadow-slate-900/10">
                        <Database size={40}/>
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded uppercase">{selectedProduct.code}</span>
                            <span className="text-[10px] font-black bg-teal-50 text-teal-600 px-2 py-1 rounded uppercase">{selectedProduct.category}</span>
                        </div>
                        <h2 className="text-4xl font-black text-slate-900 mt-2">{selectedProduct.name}</h2>
                    </div>
                </div>
                <div className="text-center md:text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Current Available Stock</p>
                    <div className="flex items-baseline gap-2 justify-center md:justify-end">
                        <h3 className="text-5xl font-black text-slate-900 tracking-tighter">{selectedProduct.quantity}</h3>
                        <span className="text-xl font-bold text-slate-400 uppercase">{selectedProduct.unit}</span>
                    </div>
                </div>
            </div>

            {isLoggedIn && (
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest mb-6 flex items-center gap-2">
                        <ShoppingBag className="text-teal-500" size={18}/> New Ledger Entry (Purchase/Sold)
                    </h3>
                    <form onSubmit={handleLedgerEntry} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Date</label>
                            <input required type="date" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={ledgerForm.date} onChange={e => setLedgerForm({...ledgerForm, date: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-green-600 uppercase ml-1">Purchase Qty</label>
                            <input type="number" placeholder="Inbound..." className="w-full p-3 bg-green-50 border border-green-100 rounded-xl text-sm font-bold text-green-700 placeholder:text-green-200 outline-none" value={ledgerForm.purchaseQuantity} onChange={e => setLedgerForm({...ledgerForm, purchaseQuantity: Number(e.target.value), soldQuantity: 0})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Purchase Source</label>
                            <input placeholder="Supplier..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={ledgerForm.purchaseAddress} onChange={e => setLedgerForm({...ledgerForm, purchaseAddress: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-red-600 uppercase ml-1">Sold Qty</label>
                            <input type="number" placeholder="Outbound..." className="w-full p-3 bg-red-50 border border-red-100 rounded-xl text-sm font-bold text-red-700 placeholder:text-red-200 outline-none" value={ledgerForm.soldQuantity} onChange={e => setLedgerForm({...ledgerForm, soldQuantity: Number(e.target.value), purchaseQuantity: 0})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Sold Purpose</label>
                            <input placeholder="Purpose/Receiver..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={ledgerForm.soldPurpose} onChange={e => setLedgerForm({...ledgerForm, soldPurpose: e.target.value})} />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" className="w-full py-3 bg-teal-600 text-white rounded-xl font-black text-xs hover:bg-teal-700 transition-all shadow-lg shadow-teal-900/10 uppercase">
                                Record Entry
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2"><History size={16}/> Transaction History Ledger</h4>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1200px]">
                        <thead className="bg-slate-900 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-5 border-r border-slate-800 text-center">Date</th>
                                <th className="px-6 py-5 border-r border-slate-800 text-center">Before Receipts</th>
                                <th className="px-6 py-5 border-r border-slate-800 text-center text-green-400">Purchase Qty</th>
                                <th className="px-6 py-5 border-r border-slate-800">Purchase Address</th>
                                <th className="px-6 py-5 border-r border-slate-800 text-center bg-slate-800/50">Total Stock</th>
                                <th className="px-6 py-5 border-r border-slate-800">Sold Purpose</th>
                                <th className="px-6 py-5 border-r border-slate-800 text-center text-red-400">Sold Qty</th>
                                <th className="px-6 py-5 border-r border-slate-800 text-center bg-teal-900/30 text-teal-200">Balance</th>
                                <th className="px-6 py-5">Make By</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                            {productTransactions.map(tx => {
                                const isPurchase = tx.type === 'purchase';
                                const totalStock = tx.balanceBefore + (isPurchase ? tx.quantity : 0);
                                const purchaseQty = isPurchase ? tx.quantity : 0;
                                const soldQty = !isPurchase ? tx.quantity : 0;

                                return (
                                    <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-xs font-bold text-slate-500 text-center border-r border-slate-100">{tx.date}</td>
                                        <td className="px-6 py-4 text-xs font-black text-slate-400 text-center border-r border-slate-100">{tx.balanceBefore}</td>
                                        <td className="px-6 py-4 text-center border-r border-slate-100 font-black text-green-600">
                                            {purchaseQty > 0 ? `+${purchaseQty}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-[10px] font-bold text-slate-500 border-r border-slate-100 truncate max-w-[150px]">
                                            {isPurchase ? tx.address : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-center font-black text-slate-800 bg-slate-50/50 border-r border-slate-100">{totalStock}</td>
                                        <td className="px-6 py-4 text-[10px] font-bold text-slate-500 border-r border-slate-100">{!isPurchase ? tx.purpose : 'N/A'}</td>
                                        <td className="px-6 py-4 text-center border-r border-slate-100 font-black text-red-600">
                                            {soldQty > 0 ? `-${soldQty}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-center font-black text-slate-900 bg-teal-50/30 border-r border-slate-100">{tx.balanceAfter}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-teal-50 flex items-center justify-center text-teal-600 shadow-sm border border-teal-100">
                                                    <UserCheck size={12}/>
                                                </div>
                                                <span className="text-[10px] font-black text-teal-700 uppercase tracking-tighter">{tx.processedBy}</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {productTransactions.length === 0 && (
                                <tr><td colSpan={9} className="px-8 py-20 text-center text-slate-300 italic">No movement recorded for this product.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
      )}
    </div>
  );

  return ledgerId ? ProductLedgerView : InventoryListView;
};

export default MasterProducts;