
import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Transaction } from '../types';
import { 
  Search, Filter, Download, ShoppingBag, 
  ArrowLeft, Calendar, MapPin, Package, 
  UserCheck, History, Trash2, Edit2, ChevronRight
} from 'lucide-react';

const Sold: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { products, setProducts, masterProducts, setMasterProducts, transactions, setTransactions, user, isLoggedIn } = useStore();
  
  const productId = searchParams.get('productId') || '';
  const selectedProduct = useMemo(() => 
    [...products, ...masterProducts].find(p => p.id === productId), 
    [products, masterProducts, productId]
  );

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    purchaseQuantity: 0,
    purchaseAddress: 'Central Store',
    soldPurpose: '',
    soldQuantity: 0
  });

  const handleTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("দয়া করে লগইন করুন।");
    if (!selectedProduct) return alert("প্রোডাক্ট সিলেক্ট করুন।");
    
    const purchaseQty = Number(formData.purchaseQuantity) || 0;
    const soldQty = Number(formData.soldQuantity) || 0;

    if (soldQty > (selectedProduct.quantity + purchaseQty)) {
        alert("সতর্কতা: স্টকে পর্যাপ্ত মালামাল নেই!");
        return;
    }

    const beforeReceipts = selectedProduct.quantity;
    const totalStock = beforeReceipts + purchaseQty;
    const balance = totalStock - soldQty;

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      date: formData.date,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      type: purchaseQty > 0 ? 'purchase' : 'sold',
      quantity: purchaseQty > 0 ? purchaseQty : soldQty,
      purpose: formData.soldPurpose,
      address: formData.purchaseAddress,
      processedBy: user?.name || 'Admin',
      balanceBefore: beforeReceipts,
      balanceAfter: balance,
      floor: formData.soldPurpose // Mapped for compatibility
    };

    setTransactions([newTx, ...transactions]);

    // Update corresponding inventory list
    const isMaster = masterProducts.some(p => p.id === selectedProduct.id);
    if (isMaster) {
        setMasterProducts(masterProducts.map(p => p.id === selectedProduct.id ? { ...p, quantity: balance } : p));
    } else {
        setProducts(products.map(p => p.id === selectedProduct.id ? { ...p, quantity: balance } : p));
    }
    
    // Reset inputs
    setFormData({ ...formData, purchaseQuantity: 0, soldQuantity: 0, soldPurpose: '' });
    alert("লেনদেন সফলভাবে সম্পন্ন হয়েছে।");
  };

  const productTransactions = useMemo(() => {
    return transactions
      .filter(t => t.productId === productId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, productId]);

  const handleDeleteTransaction = (id: string) => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই লেনদেনটি ডিলিট করতে চান? এটি ডিলিট করলে স্টকের হিসাব পুনরায় গণণা করা হবে না।")) return;
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // If no product selected, show a picker view or list
  if (!productId) {
    return (
      <div className="p-12 text-center bg-white rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <ShoppingBag size={40}/>
        </div>
        <h2 className="text-2xl font-black text-slate-800 mb-2">প্রোডাক্ট সিলেক্ট করুন</h2>
        <p className="text-slate-500 mb-8 max-w-sm mx-auto">নির্দিষ্ট প্রোডাক্টের Sold পেজ এবং লেজার হিস্ট্রি দেখতে All Products পেজে গিয়ে ঐ প্রোডাক্টের "Sold" বাটনে ক্লিক করুন।</p>
        <button onClick={() => navigate('/products')} className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:scale-105 transition-all">Go to Products</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-500">
      {/* Product Information Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <button 
          onClick={() => navigate('/products')} 
          className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-black text-xs uppercase tracking-widest group transition-all"
        >
          <div className="p-2 bg-white rounded-xl border border-slate-200 group-hover:border-teal-500 transition-colors">
              <ArrowLeft size={16}/>
          </div>
          Back to Inventory
        </button>
        <div className="flex gap-2">
           <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-slate-50 shadow-sm transition-all">
            <Download size={14}/> PDF Report
           </button>
           <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-slate-50 shadow-sm transition-all">
            <Filter size={14}/> Filter
           </button>
        </div>
      </div>

      {selectedProduct && (
        <>
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 border-b-[10px] border-b-red-500">
                <div className="flex items-center gap-6">
                    <div className="p-6 bg-slate-900 rounded-3xl text-white shadow-xl shadow-slate-900/10 relative">
                        <ShoppingBag size={40}/>
                        <div className="absolute -top-2 -right-2 p-2 bg-red-500 rounded-full border-4 border-white">
                          <History size={16}/>
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded-lg uppercase tracking-widest">{selectedProduct.code}</span>
                            <span className="text-[10px] font-black bg-red-50 text-red-600 px-2 py-1 rounded-lg uppercase tracking-widest">{selectedProduct.category}</span>
                        </div>
                        <h2 className="text-4xl font-black text-slate-900 mt-2">{selectedProduct.name}</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Movement Ledger & Consumption Page</p>
                    </div>
                </div>
                <div className="text-center md:text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Total Balance in Stock</p>
                    <div className="flex items-baseline gap-2 justify-center md:justify-end">
                        <h3 className="text-5xl font-black text-slate-900 tracking-tighter">{selectedProduct.quantity}</h3>
                        <span className="text-xl font-bold text-slate-400 uppercase">{selectedProduct.unit}</span>
                    </div>
                </div>
            </div>

            {/* Transaction Form as Requested */}
            {isLoggedIn && (
                <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-1.5 h-8 bg-red-500 rounded-full"></div>
                      <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest">Add Movement Records (Purchase/Sold)</h3>
                    </div>
                    <form onSubmit={handleTransaction} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Date</label>
                            <input required type="date" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-teal-500/20 outline-none" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-green-600 uppercase ml-1">Purchase Quantity</label>
                            <input type="number" placeholder="Stock in..." className="w-full p-4 bg-green-50/50 border border-green-100 rounded-2xl text-sm font-bold text-green-700 placeholder:text-green-300 outline-none focus:ring-2 focus:ring-green-500/20" value={formData.purchaseQuantity} onChange={e => setFormData({...formData, purchaseQuantity: Number(e.target.value), soldQuantity: 0})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Purchase Address</label>
                            <input placeholder="Ex: Central Store..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" value={formData.purchaseAddress} onChange={e => setFormData({...formData, purchaseAddress: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-red-600 uppercase ml-1">Sold Quantity</label>
                            <input type="number" placeholder="Stock out..." className="w-full p-4 bg-red-50/50 border border-red-100 rounded-2xl text-sm font-bold text-red-700 placeholder:text-red-300 outline-none focus:ring-2 focus:ring-red-500/20" value={formData.soldQuantity} onChange={e => setFormData({...formData, soldQuantity: Number(e.target.value), purchaseQuantity: 0})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Sold Purpose</label>
                            <input placeholder="Floor / Room / Use..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" value={formData.soldPurpose} onChange={e => setFormData({...formData, soldPurpose: e.target.value})} />
                        </div>
                        <div className="lg:col-span-5 flex justify-end">
                            <button type="submit" className="px-12 py-4 bg-red-600 text-white rounded-2xl font-black text-sm hover:bg-red-700 transition-all shadow-xl shadow-red-900/10 uppercase tracking-widest flex items-center gap-2">
                                <History size={20}/> Record Movement
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Ledger Table - Exact Format Requested */}
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 bg-slate-900 text-white border-b border-white/5 flex items-center justify-between">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-teal-400">Transaction History Ledger Table</h4>
                    <span className="text-[10px] font-bold text-slate-400">Automatic Stock Calculation System</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1400px]">
                        <thead className="bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-5 border-r border-slate-100 text-center">Date</th>
                                <th className="px-6 py-5 border-r border-slate-100 text-center">Before Receipts</th>
                                <th className="px-6 py-5 border-r border-slate-100 text-center text-green-600">Purchase Quantity</th>
                                <th className="px-6 py-5 border-r border-slate-100">Purchase Address</th>
                                <th className="px-6 py-5 border-r border-slate-100 text-center bg-slate-100/30">Total Stock</th>
                                <th className="px-6 py-5 border-r border-slate-100">Sold Purpose</th>
                                <th className="px-6 py-5 border-r border-slate-100 text-center text-red-600">Sold Quantity</th>
                                <th className="px-6 py-5 border-r border-slate-100 text-center bg-red-50 font-black text-red-900">Balance</th>
                                <th className="px-6 py-5 border-r border-slate-100">Make By</th>
                                <th className="px-6 py-5 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                            {productTransactions.map(tx => {
                                const isPurchase = tx.type === 'purchase';
                                const totalStock = tx.balanceBefore + (isPurchase ? tx.quantity : 0);
                                const purchaseQty = isPurchase ? tx.quantity : 0;
                                const soldQty = !isPurchase ? tx.quantity : 0;

                                return (
                                    <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-6 py-4 text-xs font-bold text-slate-500 text-center border-r border-slate-100">{tx.date}</td>
                                        <td className="px-6 py-4 text-sm font-black text-slate-400 text-center border-r border-slate-100">{tx.balanceBefore}</td>
                                        <td className="px-6 py-4 text-center border-r border-slate-100 font-black text-green-600 text-lg">
                                            {purchaseQty > 0 ? `+${purchaseQty}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-[11px] font-bold text-slate-500 border-r border-slate-100 max-w-[150px] truncate">
                                            {isPurchase ? tx.address : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-center font-black text-slate-800 bg-slate-50/50 border-r border-slate-100 text-lg">{totalStock}</td>
                                        <td className="px-6 py-4 text-[11px] font-bold text-slate-500 border-r border-slate-100">
                                            {!isPurchase ? (
                                              <div className="flex items-center gap-1">
                                                <MapPin size={12} className="text-red-400"/> {tx.purpose}
                                              </div>
                                            ) : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-center border-r border-slate-100 font-black text-red-600 text-lg">
                                            {soldQty > 0 ? `-${soldQty}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-center font-black text-red-900 bg-red-50 border-r border-slate-100 text-xl">{tx.balanceAfter}</td>
                                        <td className="px-6 py-4 border-r border-slate-100">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg">
                                                    <UserCheck size={14}/>
                                                </div>
                                                <span className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">{tx.processedBy}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                          {isLoggedIn && (
                                            <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                              <button className="p-2 text-slate-400 hover:text-blue-500"><Edit2 size={16}/></button>
                                              <button onClick={() => handleDeleteTransaction(tx.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
                                            </div>
                                          )}
                                        </td>
                                    </tr>
                                );
                            })}
                            {productTransactions.length === 0 && (
                                <tr><td colSpan={10} className="px-8 py-24 text-center text-slate-300 italic font-medium">এই প্রোডাক্টের জন্য এখনো কোনো লেনদেন পাওয়া যায়নি।</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
      )}
    </div>
  );
};

export default Sold;
