
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useStore } from '../store';
import { Transaction, Product } from '../types';
import { 
  Plus, Trash2, Calendar, ShoppingBag, 
  Search, User, Package, Filter, X,
  AlertCircle, History as HistoryIcon
} from 'lucide-react';

const Purchase: React.FC = () => {
  const { products, setProducts, masterProducts, setMasterProducts, transactions, setTransactions, user, isLoggedIn } = useStore();
  
  // State for the multiple purchase rows
  const [purchaseRows, setPurchaseRows] = useState(() => [
    { id: Math.random().toString(36).substr(2, 9), productId: '', productName: '', quantity: 0, isMaster: false }
  ]);
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterDate, setFilterDate] = useState('');
  const [activeSearchId, setActiveSearchId] = useState<string | null>(null);
  
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Auto-close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setActiveSearchId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addRow = () => setPurchaseRows([...purchaseRows, { 
    id: Math.random().toString(36).substr(2, 9), 
    productId: '', 
    productName: '', 
    quantity: 0, 
    isMaster: false 
  }]);

  const removeRow = (rowId: string) => {
    if (purchaseRows.length > 1) {
      setPurchaseRows(purchaseRows.filter(r => r.id !== rowId));
    }
  };

  const updateRow = (rowId: string, field: string, val: any) => {
    setPurchaseRows(prev => prev.map(row => {
      if (row.id === rowId) {
        const updatedRow = { ...row, [field]: val };
        // Reset product selection if the storage source (Master vs Indoor) changes
        if (field === 'isMaster') {
          updatedRow.productId = '';
          updatedRow.productName = '';
        }
        return updatedRow;
      }
      return row;
    }));
  };

  const handleSelectProduct = (rowId: string, product: Product) => {
    updateRow(rowId, 'productName', product.name);
    updateRow(rowId, 'productId', product.id);
    setActiveSearchId(null);
  };

  const handleBulkPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("দয়া করে লগইন করুন।");

    const updatedProducts = [...products];
    const updatedMasterProducts = [...masterProducts];
    const newTxs: Transaction[] = [];

    purchaseRows.forEach(row => {
      if (!row.productName || row.quantity <= 0) return;
      
      const isKnownProduct = row.productId !== '';

      if (isKnownProduct) {
        if (row.isMaster) {
          const pIdx = updatedMasterProducts.findIndex(p => p.id === row.productId);
          if (pIdx !== -1) {
            const p = updatedMasterProducts[pIdx];
            newTxs.push({
              id: Math.random().toString(36).substr(2, 9),
              date: purchaseDate,
              productId: p.id,
              productName: `${p.name} (Master)`,
              type: 'purchase',
              quantity: row.quantity,
              processedBy: user?.name || 'Admin',
              balanceBefore: p.quantity,
              balanceAfter: p.quantity + row.quantity
            });
            updatedMasterProducts[pIdx] = { ...p, quantity: p.quantity + row.quantity };
          }
        } else {
          const pIdx = updatedProducts.findIndex(p => p.id === row.productId);
          if (pIdx !== -1) {
            const p = updatedProducts[pIdx];
            newTxs.push({
              id: Math.random().toString(36).substr(2, 9),
              date: purchaseDate,
              productId: p.id,
              productName: p.name,
              type: 'purchase',
              quantity: row.quantity,
              processedBy: user?.name || 'Admin',
              balanceBefore: p.quantity,
              balanceAfter: p.quantity + row.quantity
            });
            updatedProducts[pIdx] = { ...p, quantity: p.quantity + row.quantity };
          }
        }
      } else {
        // Support for non-database items: Record the transaction but don't update inventory lists
        newTxs.push({
          id: Math.random().toString(36).substr(2, 9),
          date: purchaseDate,
          productId: 'temp-' + Date.now() + Math.random(),
          productName: `${row.productName} (One-time)`,
          type: 'purchase',
          quantity: row.quantity,
          processedBy: user?.name || 'Admin',
          balanceBefore: 0,
          balanceAfter: row.quantity
        });
      }
    });

    if (newTxs.length === 0) return alert("সঠিক তথ্য প্রদান করুন।");

    setTransactions([...newTxs, ...transactions]);
    setProducts(updatedProducts);
    setMasterProducts(updatedMasterProducts);
    
    // Reset form
    setPurchaseRows([{ 
      id: Math.random().toString(36).substr(2, 9), 
      productId: '', 
      productName: '', 
      quantity: 0, 
      isMaster: false 
    }]);
    alert("পারচেজ সফলভাবে সম্পন্ন হয়েছে!");
  };

  // Memoized grouping of transactions by date
  const groupedPurchases = useMemo(() => {
    const history = transactions.filter(t => 
      t.type === 'purchase' && (filterDate ? t.date === filterDate : true)
    );
    
    const groups: { [date: string]: { entries: Transaction[], makeBy: string } } = {};
    
    history.forEach(t => {
      if (!groups[t.date]) {
        groups[t.date] = { entries: [], makeBy: t.processedBy };
      }
      groups[t.date].entries.push(t);
    });

    return Object.keys(groups)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map(date => ({
        date,
        ...groups[date]
      }));
  }, [transactions, filterDate]);

  const dayBlockColors = [
    'bg-emerald-50/60 border-emerald-100',
    'bg-blue-50/60 border-blue-100',
    'bg-indigo-50/60 border-indigo-100',
    'bg-teal-50/60 border-teal-100',
    'bg-slate-100/60 border-slate-200'
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      
      {/* 1. Purchase Entry Form */}
      {isLoggedIn && (
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-teal-500"></div>
          
          <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
            <div className="flex items-center gap-5">
               <div className="p-5 bg-teal-50 text-teal-600 rounded-[1.5rem] shadow-sm">
                  <ShoppingBag size={32}/>
               </div>
               <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Purchase Entry</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Inbound Stock Registration</p>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="space-y-1 text-right">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">Purchase Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-500" size={18}/>
                    <input 
                      type="date" 
                      className="pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black outline-none focus:ring-4 focus:ring-teal-500/10 transition-all" 
                      value={purchaseDate} 
                      onChange={e => setPurchaseDate(e.target.value)} 
                    />
                  </div>
               </div>
            </div>
          </div>

          <form onSubmit={handleBulkPurchase} className="space-y-6">
            {purchaseRows.map((row) => {
              const suggestions = (row.isMaster ? masterProducts : products).filter(p => 
                p.name.toLowerCase().includes(row.productName.toLowerCase()) && row.productName.length > 0
              );

              return (
                <div key={row.id} className="flex flex-col md:flex-row gap-5 items-end p-8 bg-slate-50/40 rounded-[2rem] border border-slate-100 animate-in slide-in-from-left duration-300 relative group/row hover:bg-white hover:border-teal-100 transition-all">
                  
                  {/* Storage Source Toggle */}
                  <div className="w-full md:w-56 space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Inventory Source</label>
                     <select 
                      className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-teal-500 transition-colors cursor-pointer" 
                      value={row.isMaster ? 'true' : 'false'} 
                      onChange={e => updateRow(row.id, 'isMaster', e.target.value === 'true')}
                     >
                        <option value="false">Indoor Store</option>
                        <option value="true">Master Inventory</option>
                     </select>
                  </div>
                  
                  {/* Searchable Product Input */}
                  <div className="flex-1 w-full space-y-2 relative">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Search Product Name</label>
                    <div className="relative">
                      <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/row:text-teal-500 transition-colors" size={20}/>
                      <input 
                        required 
                        autoComplete="off"
                        placeholder="Type product name to find..." 
                        className="w-full pl-14 pr-6 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-8 focus:ring-teal-500/5 transition-all" 
                        value={row.productName} 
                        onFocus={() => setActiveSearchId(row.id)}
                        onChange={e => {
                          updateRow(row.id, 'productName', e.target.value);
                          updateRow(row.id, 'productId', ''); // Reset ID if user types manually
                        }} 
                      />
                    </div>
                    
                    {/* Floating Suggestions */}
                    {activeSearchId === row.id && suggestions.length > 0 && (
                      <div ref={suggestionsRef} className="absolute top-full left-0 w-full mt-3 bg-white border border-slate-200 rounded-[1.5rem] shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {suggestions.map(p => (
                          <button 
                            key={p.id} 
                            type="button"
                            onClick={() => handleSelectProduct(row.id, p)}
                            className="w-full px-6 py-4 text-left hover:bg-teal-50 flex items-center justify-between group/item transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <Package size={20} className="text-slate-300 group-hover/item:text-teal-500"/>
                              <div>
                                <p className="text-sm font-black text-slate-700">{p.name}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.code}</p>
                              </div>
                            </div>
                            <span className="text-[10px] font-black text-teal-600 bg-teal-50 px-3 py-1 rounded-full uppercase tracking-tighter">Stock: {p.quantity}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    
                    {/* Support for non-database products info */}
                    {activeSearchId === row.id && row.productName.length > 0 && suggestions.length === 0 && row.productId === '' && (
                       <div className="absolute top-full left-0 w-full mt-3 bg-white p-5 border border-slate-200 rounded-[1.5rem] shadow-2xl z-50 animate-in fade-in zoom-in-95">
                          <div className="flex items-center gap-4 text-amber-600">
                             <AlertCircle size={24}/>
                             <div>
                                <p className="text-sm font-black">Unknown Product</p>
                                <p className="text-[10px] font-medium text-slate-500 leading-tight">This will be recorded as a one-time purchase record without affecting main inventory stock.</p>
                             </div>
                          </div>
                          <button type="button" onClick={() => setActiveSearchId(null)} className="mt-3 w-full py-3 bg-slate-100 rounded-xl text-[10px] font-black uppercase text-slate-500 hover:bg-slate-200 transition-colors">Confirm Name</button>
                       </div>
                    )}
                  </div>

                  {/* Quantity Input */}
                  <div className="w-full md:w-36 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Qty</label>
                    <input 
                      type="number" 
                      className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-base font-black outline-none focus:border-teal-500 transition-all" 
                      value={row.quantity} 
                      onChange={e => updateRow(row.id, 'quantity', Number(e.target.value))} 
                    />
                  </div>

                  <button 
                    type="button" 
                    onClick={() => removeRow(row.id)} 
                    className="p-5 text-slate-300 hover:text-red-500 transition-all bg-white rounded-2xl border border-slate-200 hover:border-red-100 hover:bg-red-50 mb-0.5"
                  >
                    <Trash2 size={22}/>
                  </button>
                </div>
              );
            })}
            
            <div className="flex flex-col md:flex-row justify-between items-center pt-8 gap-6 border-t border-slate-100">
               <button 
                type="button" 
                onClick={addRow} 
                className="flex items-center gap-3 text-teal-600 font-black text-xs uppercase tracking-[0.2em] hover:bg-teal-50 px-8 py-4 rounded-[1.2rem] border-2 border-dashed border-teal-200 transition-all"
               >
                  <Plus size={20}/> Add Another Product
                </button>
                <button 
                  type="submit" 
                  className="w-full md:w-auto px-16 py-5 bg-teal-600 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-teal-500/30 hover:bg-teal-700 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Save Full Purchase List
                </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Grouped Purchase Ledger History */}
      <div className="space-y-8">
        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl"></div>
          
          <div className="flex items-center gap-6 relative z-10">
              <div className="p-5 bg-teal-500 rounded-[1.8rem] shadow-xl shadow-teal-500/20">
                  <HistoryIcon size={32}/>
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Purchase Ledger</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Daily aggregated inbound history</p>
              </div>
          </div>
          
          <div className="flex items-center gap-4 relative z-10">
              <div className="relative group/filter">
                <Filter className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within/filter:text-teal-400 transition-colors" size={20} />
                <input 
                  type="date"
                  className="pl-14 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-xs font-black w-full md:w-64 outline-none focus:ring-4 focus:ring-teal-500/40 transition-all text-white" 
                  value={filterDate} 
                  onChange={e => setFilterDate(e.target.value)} 
                />
                {filterDate && (
                  <button onClick={() => setFilterDate('')} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                    <X size={18}/>
                  </button>
                )}
              </div>
          </div>
        </div>

        <div className="space-y-10">
          {groupedPurchases.map((group, groupIdx) => (
            <div key={group.date} className={`${dayBlockColors[groupIdx % dayBlockColors.length]} rounded-[3rem] border-2 shadow-sm overflow-hidden animate-in slide-in-from-bottom duration-700`}>
              
              {/* Day Header Block */}
              <div className="px-10 py-8 border-b border-inherit flex flex-col md:flex-row justify-between items-center gap-6 bg-white/30 backdrop-blur-sm">
                <div className="flex items-center gap-10">
                  <div className="px-8 py-3 bg-white rounded-[1.5rem] border border-inherit shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Entry Date</p>
                    <div className="flex items-center gap-3">
                      <Calendar size={16} className="text-teal-600"/>
                      <p className="text-lg font-black text-slate-800">{group.date}</p>
                    </div>
                  </div>
                  <div className="px-8 py-3 bg-white rounded-[1.5rem] border border-inherit shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Make By (Processed Admin)</p>
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-slate-900 text-white rounded-full flex items-center justify-center">
                        <User size={12}/>
                      </div>
                      <p className="text-lg font-black text-slate-800 uppercase tracking-tight">{group.makeBy}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                    <div className="bg-white/50 px-6 py-3 rounded-2xl border border-inherit flex items-center gap-3">
                       <Package size={18} className="text-slate-400"/>
                       <span className="text-sm font-black text-slate-600 uppercase tracking-wider">
                        {group.entries.length} Items Listed
                       </span>
                    </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400/70 border-b border-inherit bg-white/10">
                    <tr>
                      <th className="px-12 py-6 text-center">Serial</th>
                      <th className="px-12 py-6">Products Name</th>
                      <th className="px-12 py-6 text-center">Purchase Quantity</th>
                      <th className="px-12 py-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit/20">
                    {group.entries.map((t, i) => (
                      <tr key={t.id} className="hover:bg-white/40 transition-all group/row">
                        <td className="px-12 py-8 text-slate-400 font-mono text-sm font-bold text-center">
                           #{(i + 1).toString().padStart(2, '0')}
                        </td>
                        <td className="px-12 py-8">
                           <div className="flex items-center gap-4">
                              <div className="p-3 bg-white rounded-2xl border border-inherit shadow-sm group-hover/row:scale-110 transition-transform">
                                 <Package size={22} className="text-teal-600"/>
                              </div>
                              <div>
                                <h4 className="font-black text-slate-800 text-base tracking-tight leading-tight">{t.productName}</h4>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                  {t.productId.startsWith('temp') ? 'Single Entry Item' : 'System Inventory Asset'}
                                </p>
                              </div>
                           </div>
                        </td>
                        <td className="px-12 py-8 text-center">
                          <span className="px-6 py-2.5 bg-emerald-500/10 text-emerald-700 border border-emerald-200 rounded-[1.2rem] font-black text-lg shadow-sm">
                            +{t.quantity}
                          </span>
                        </td>
                        <td className="px-12 py-8 text-right">
                          {isLoggedIn && (
                            <button 
                              onClick={() => {
                                if(window.confirm("আপনি কি এই রেকর্ডটি মুছে ফেলতে চান? এটি ইনভেন্টরি ব্যালেন্সে প্রভাব ফেলবে না।")) {
                                  setTransactions(transactions.filter(item => item.id !== t.id));
                                }
                              }}
                              className="p-4 text-slate-300 hover:text-red-500 hover:bg-white rounded-2xl transition-all opacity-0 group-hover/row:opacity-100 shadow-sm border border-transparent hover:border-red-100"
                            >
                              <Trash2 size={20}/>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {groupedPurchases.length === 0 && (
            <div className="py-40 text-center bg-white rounded-[4rem] border border-slate-200 shadow-sm">
                <div className="w-32 h-32 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-8">
                    <ShoppingBag size={64}/>
                </div>
                <h3 className="text-3xl font-black text-slate-300 tracking-tight">Purchase Ledger is Empty</h3>
                <p className="text-slate-400 font-bold mt-3 uppercase text-xs tracking-[0.3em] italic">No inbound transaction history recorded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Purchase;
