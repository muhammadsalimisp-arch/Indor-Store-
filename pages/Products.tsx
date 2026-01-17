
import React, { useState } from 'react';
import { 
  Plus, Search, Download, Edit2, Trash2, 
  ShoppingCart, PlusSquare, X, Package, 
  AlertCircle, FileSpreadsheet, FileText 
} from 'lucide-react';
import { useStore } from '../store';
import { Product, Transaction } from '../types';
import { useNavigate } from 'react-router-dom';

const Products: React.FC = () => {
  const { products, setProducts, transactions, setTransactions, user, isLoggedIn } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    unit: 'pcs',
    initialQuantity: 0,
    purchasePrice: 0,
    minStock: 5
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', category: '', unit: 'pcs', initialQuantity: 0, purchasePrice: 0, minStock: 5 });
    setShowForm(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingId(p.id);
    setFormData({
      name: p.name,
      category: p.category,
      unit: p.unit,
      initialQuantity: p.quantity,
      purchasePrice: p.purchasePrice,
      minStock: p.minStock
    });
    setShowForm(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("দয়া করে লগইন করুন।");

    if (editingId) {
      // Update existing
      setProducts(products.map(p => p.id === editingId ? { 
        ...p, 
        name: formData.name, 
        category: formData.category, 
        unit: formData.unit, 
        quantity: Number(formData.initialQuantity),
        purchasePrice: Number(formData.purchasePrice),
        minStock: Number(formData.minStock)
      } : p));
      alert("সফলভাবে আপডেট করা হয়েছে!");
    } else {
      // Check duplicate
      if (products.some(p => p.name.toLowerCase() === formData.name.toLowerCase())) {
        alert("সতর্কতা: এই নামের প্রোডাক্ট ইতিমধ্যে ডাটাবেসে আছে!");
        return;
      }

      // Add new
      const newId = Math.random().toString(36).substr(2, 9);
      const newCode = `PR-${(products.length + 101).toString()}`;
      const newProduct: Product = {
        id: newId,
        code: newCode,
        name: formData.name,
        category: formData.category,
        subCategory: '',
        unit: formData.unit,
        quantity: Number(formData.initialQuantity),
        purchasePrice: Number(formData.purchasePrice),
        location: '',
        minStock: Number(formData.minStock),
        createdAt: new Date().toISOString()
      };

      setProducts([...products, newProduct]);

      // Record initial transaction if quantity > 0
      if (newProduct.quantity > 0) {
        const initTx: Transaction = {
          id: Math.random().toString(36).substr(2, 9),
          date: new Date().toISOString().split('T')[0],
          productId: newId,
          productName: newProduct.name,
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
  };

  const handleDelete = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই প্রোডাক্টটি ডিলিট করতে চান? এটি ডিলিট করলে এর সকল ট্রানজেকশন হিস্ট্রি মুছে যাবে।")) {
      setProducts(products.filter(p => p.id !== id));
      setTransactions(transactions.filter(t => t.productId !== id));
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-teal-500 rounded-2xl text-white shadow-lg shadow-teal-500/20">
            <Package size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">All Products</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Inventory Management</p>
          </div>
        </div>
        <div className="flex gap-2">
           <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all">
            <Download size={14} /> Export Report
           </button>
           {isLoggedIn && (
             <button 
               onClick={handleOpenAdd}
               className="px-6 py-2 bg-teal-600 text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-teal-700 transition-all shadow-lg shadow-teal-900/10"
             >
              <Plus size={16} /> Add New Product
             </button>
           )}
        </div>
      </div>

      {/* Add/Edit Product Form */}
      {showForm && (
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl animate-in slide-in-from-top-4 duration-500 relative">
          <button onClick={() => setShowForm(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20}/>
          </button>
          <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest mb-6 flex items-center gap-2">
            <div className="w-2 h-2 bg-teal-500 rounded-full"></div> {editingId ? 'Edit Product Details' : 'Product Registration Form'}
          </h3>
          <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-5">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Product Name</label>
              <input required placeholder="Item name..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500/20" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Category</label>
              <input required placeholder="Category..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Unit</label>
              <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})}>
                <option value="pcs">Pcs</option>
                <option value="kg">Kg</option>
                <option value="liter">Liter</option>
                <option value="meter">Meter</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">{editingId ? 'Current Stock' : 'Initial Qty'}</label>
              <input required type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold" value={formData.initialQuantity} onChange={e => setFormData({...formData, initialQuantity: Number(e.target.value)})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Purchase Price</label>
              <input required type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold" value={formData.purchasePrice} onChange={e => setFormData({...formData, purchasePrice: Number(e.target.value)})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Short Qty Alert</label>
              <input required type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold" value={formData.minStock} onChange={e => setFormData({...formData, minStock: Number(e.target.value)})} />
            </div>
            <div className="md:col-span-3 lg:col-span-6 flex justify-end gap-3 mt-4">
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 bg-slate-100 text-slate-600 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200">Cancel</button>
              <button type="submit" className="px-10 py-2 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:scale-105 transition-all">
                {editingId ? 'Update Product' : 'Register Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inventory Table Container */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search products by code, name or category..."
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 outline-none font-medium text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-teal-600 hover:border-teal-500 transition-all shadow-sm"><FileSpreadsheet size={20}/></button>
            <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 hover:border-red-500 transition-all shadow-sm"><FileText size={20}/></button>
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
              {filteredProducts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-all group">
                  <td className="px-8 py-5 font-mono text-[11px] font-black text-slate-400 group-hover:text-teal-600 transition-colors">{p.code}</td>
                  <td className="px-8 py-5">
                    <div className="font-bold text-slate-800">{p.name}</div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-tighter">{p.category}</span>
                  </td>
                  <td className={`px-8 py-5 font-black text-lg ${p.quantity <= p.minStock ? 'text-red-500' : 'text-slate-700'}`}>
                    {p.quantity} <span className="text-[10px] font-normal uppercase text-slate-400">{p.unit}</span>
                    {p.quantity <= p.minStock && (
                      <div className="flex items-center gap-1 text-[9px] text-red-400 uppercase mt-1 animate-pulse">
                        <AlertCircle size={10}/> Low Stock
                      </div>
                    )}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center justify-center gap-3">
                      <div className="flex items-center gap-2 pr-4 border-r border-slate-100">
                        <button 
                          onClick={() => navigate(`/sold?productId=${p.id}`)} 
                          className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1 shadow-sm"
                          title="Record Consumption"
                        >
                          <ShoppingCart size={14} /> Sold
                        </button>
                        <button 
                          onClick={() => navigate(`/purchase?productId=${p.id}`)} 
                          className="px-4 py-2 bg-green-50 text-green-600 hover:bg-green-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1 shadow-sm"
                          title="Restock Item"
                        >
                          <PlusSquare size={14} /> Purchase
                        </button>
                      </div>
                      
                      {isLoggedIn && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleOpenEdit(p)}
                            className="p-2 bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white rounded-xl transition-all shadow-sm"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(p.id)} 
                            className="p-2 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <div className="p-4 bg-slate-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <Search size={32}/>
                    </div>
                    <p className="text-slate-400 font-bold">No products matching your search.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Products;
