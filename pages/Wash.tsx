
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { WASH_CATEGORIES, WASH_ITEMS, WASH_PERSONNEL } from '../constants';
import { 
  Shirt, Plus, Trash2, Search, ArrowUpCircle, 
  ArrowDownCircle, Download, UserCheck, Calendar,
  Filter, X, User, ClipboardList
} from 'lucide-react';
import { WashEntry } from '../types';

const Wash: React.FC = () => {
  const { washLogs, setWashLogs, user, isLoggedIn } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  
  const [sendRows, setSendRows] = useState([{ type: 'Word' as any, name: 'বেডশীট', quantity: 0 }]);
  const [receiveRows, setReceiveRows] = useState([{ type: 'Word' as any, name: 'বেডশীট', quantity: 0 }]);
  const [sendDate, setSendDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiveDate, setReceiveDate] = useState(new Date().toISOString().split('T')[0]);
  const [washBy, setWashBy] = useState(WASH_PERSONNEL[0]);

  const addRow = (isSend: boolean) => (isSend ? setSendRows([...sendRows, { type: 'Word', name: 'বেডশীট', quantity: 0 }]) : setReceiveRows([...receiveRows, { type: 'Word', name: 'বেডশীট', quantity: 0 }]));
  const removeRow = (idx: number, isSend: boolean) => {
    const s = isSend ? setSendRows : setReceiveRows;
    const c = isSend ? sendRows : receiveRows;
    if (c.length > 1) s(c.filter((_, i) => i !== idx));
  };
  const updateRow = (idx: number, field: string, val: any, isSend: boolean) => {
    const s = isSend ? setSendRows : setReceiveRows;
    const c = [...(isSend ? sendRows : receiveRows)];
    c[idx] = { ...c[idx], [field]: val };
    if (field === 'type') c[idx].name = (WASH_ITEMS as any)[val][0];
    s(c);
  };

  const handleSave = (isSend: boolean) => {
    if (!isLoggedIn) return alert("দয়া করে লগইন করুন।");
    const rows = isSend ? sendRows : receiveRows;
    const date = isSend ? sendDate : receiveDate;
    
    const entries: WashEntry[] = rows.filter(r => r.quantity > 0).map(r => ({
      id: Math.random().toString(36).substr(2, 9),
      date, 
      type: r.type, 
      itemName: r.name,
      quantitySent: isSend ? r.quantity : 0,
      quantityReceived: !isSend ? r.quantity : 0,
      washBy: isSend ? washBy : 'N/A',
      makeBy: user?.name || 'Admin'
    }));
    
    if (!entries.length) return alert("সঠিক পরিমাণ প্রদান করুন।");
    setWashLogs([...entries, ...washLogs]);
    
    if (isSend) {
      setSendRows([{ type: 'Word', name: 'বেডশীট', quantity: 0 }]);
    } else {
      setReceiveRows([{ type: 'Word', name: 'বেডশীট', quantity: 0 }]);
    }
    alert("সফলভাবে সেভ করা হয়েছে!");
  };

  // Logic to group washLogs by Date and then Aggregate by Item Name
  const groupedLogs = useMemo(() => {
    const filtered = washLogs.filter(log => {
      const matchesSearch = log.itemName.includes(searchTerm) || log.type.includes(searchTerm);
      const matchesDate = filterDate ? log.date === filterDate : true;
      return matchesSearch && matchesDate;
    });

    const groups: { [date: string]: { [itemKey: string]: WashEntry } } = {};
    
    filtered.forEach(log => {
      if (!groups[log.date]) groups[log.date] = {};
      
      // Composite key to aggregate items of same type and name on same day
      const itemKey = `${log.type}-${log.itemName}`;
      
      if (!groups[log.date][itemKey]) {
        groups[log.date][itemKey] = { ...log };
      } else {
        // Aggregate quantities
        groups[log.date][itemKey].quantitySent += log.quantitySent;
        groups[log.date][itemKey].quantityReceived += log.quantityReceived;
        // Keep the most relevant washBy/makeBy
        if (log.washBy !== 'N/A') groups[log.date][itemKey].washBy = log.washBy;
      }
    });

    // Sort by date descending
    return Object.keys(groups)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map(date => {
        const itemEntries = Object.values(groups[date]);
        return {
          date,
          entries: itemEntries,
          washBy: itemEntries.find(e => e.washBy !== 'N/A')?.washBy || 'N/A',
          makeBy: itemEntries[0]?.makeBy || 'N/A'
        };
      });
  }, [washLogs, searchTerm, filterDate]);

  const dayColors = [
    'bg-teal-50 border-teal-200 text-teal-900',
    'bg-blue-50 border-blue-200 text-blue-900',
    'bg-slate-50 border-slate-200 text-slate-900',
    'bg-indigo-50 border-indigo-200 text-indigo-900',
    'bg-violet-50 border-violet-200 text-violet-900'
  ];

  const getDayColor = (index: number) => dayColors[index % dayColors.length];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {isLoggedIn && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Sending Form */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm border-t-8 border-t-red-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-red-50 text-red-500 rounded-2xl">
                    <ArrowUpCircle size={24}/>
                </div>
                <h3 className="text-lg font-black text-slate-800 tracking-tight">কাপড় ওয়াশ এ পাঠানোর ফরম</h3>
              </div>
              <div className="flex gap-2">
                <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">তারিখ</p>
                    <input type="date" className="p-2 border border-slate-200 rounded-xl text-[11px] font-bold outline-none focus:ring-2 focus:ring-teal-500/20" value={sendDate} onChange={e => setSendDate(e.target.value)} />
                </div>
                <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">ওয়াশ বাই</p>
                    <select className="p-2 border border-slate-200 rounded-xl text-[11px] font-bold outline-none" value={washBy} onChange={e => setWashBy(e.target.value)}>
                        {WASH_PERSONNEL.map(p => <option key={p}>{p}</option>)}
                    </select>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
                {sendRows.map((r, i) => (
                <div key={i} className="flex gap-3 items-end animate-in slide-in-from-left duration-300">
                    <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-1">বিভাগ</label>
                        <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" value={r.type} onChange={e => updateRow(i, 'type', e.target.value, true)}>
                            {WASH_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                        </select>
                    </div>
                    <div className="flex-[2] space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-1">কাপড়ের নাম</label>
                        <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" value={r.name} onChange={e => updateRow(i, 'name', e.target.value, true)}>
                            {(WASH_ITEMS as any)[r.type].map((item: string) => <option key={item}>{item}</option>)}
                        </select>
                    </div>
                    <div className="w-24 space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-1">পরিমাণ</label>
                        <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" placeholder="Qty" value={r.quantity} onChange={e => updateRow(i, 'quantity', Number(e.target.value), true)} />
                    </div>
                    <button onClick={() => removeRow(i, true)} className="p-3 text-slate-300 hover:text-red-500 transition-colors bg-slate-50 rounded-xl border border-slate-100">
                        <Trash2 size={18}/>
                    </button>
                </div>
                ))}
            </div>

            <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
              <button onClick={() => addRow(true)} className="flex items-center gap-2 text-teal-600 font-black text-xs uppercase tracking-widest border border-teal-100 px-4 py-2 rounded-xl hover:bg-teal-50 transition-all">
                <Plus size={16}/> আরও কাপড় যোগ করুন
              </button>
              <button onClick={() => handleSave(true)} className="px-10 py-3 bg-red-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/10 hover:scale-105 active:scale-95 transition-all">
                ওয়াশ এ পাঠান
              </button>
            </div>
          </div>

          {/* Receiving Form */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm border-t-8 border-t-green-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-50 text-green-500 rounded-2xl">
                    <ArrowDownCircle size={24}/>
                </div>
                <h3 className="text-lg font-black text-slate-800 tracking-tight">ওয়াশ থেকে গ্রহণ করার ফরম</h3>
              </div>
              <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-right">তারিখ</p>
                    <input type="date" className="p-2 border border-slate-200 rounded-xl text-[11px] font-bold outline-none focus:ring-2 focus:ring-teal-500/20" value={receiveDate} onChange={e => setReceiveDate(e.target.value)} />
              </div>
            </div>
            
            <div className="space-y-3">
                {receiveRows.map((r, i) => (
                <div key={i} className="flex gap-3 items-end animate-in slide-in-from-right duration-300">
                    <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-1">বিভাগ</label>
                        <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" value={r.type} onChange={e => updateRow(i, 'type', e.target.value, false)}>
                            {WASH_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                        </select>
                    </div>
                    <div className="flex-[2] space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-1">কাপড়ের নাম</label>
                        <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" value={r.name} onChange={e => updateRow(i, 'name', e.target.value, false)}>
                            {(WASH_ITEMS as any)[r.type].map((item: string) => <option key={item}>{item}</option>)}
                        </select>
                    </div>
                    <div className="w-24 space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-1">পরিমাণ</label>
                        <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" placeholder="Qty" value={r.quantity} onChange={e => updateRow(i, 'quantity', Number(e.target.value), false)} />
                    </div>
                    <button onClick={() => removeRow(i, false)} className="p-3 text-slate-300 hover:text-red-500 transition-colors bg-slate-50 rounded-xl border border-slate-100">
                        <Trash2 size={18}/>
                    </button>
                </div>
                ))}
            </div>

            <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
              <button onClick={() => addRow(false)} className="flex items-center gap-2 text-teal-600 font-black text-xs uppercase tracking-widest border border-teal-100 px-4 py-2 rounded-xl hover:bg-teal-50 transition-all">
                <Plus size={16}/> আরও কাপড় যোগ করুন
              </button>
              <button onClick={() => handleSave(false)} className="px-10 py-3 bg-green-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-green-900/10 hover:scale-105 active:scale-95 transition-all">
                স্টক এ গ্রহণ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grouped & Aggregated History List */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 bg-slate-900 text-white border-b border-white/10 flex flex-col md:flex-row justify-between gap-6">
          <div className="flex items-center gap-4">
              <div className="p-4 bg-teal-500 rounded-2xl shadow-lg shadow-teal-500/20">
                  <Shirt size={28}/>
              </div>
              <div>
                <h3 className="text-xl font-black">Daily Wash Logs (Aggregated)</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Unified Item Tracking System</p>
              </div>
          </div>
          <div className="flex items-center gap-3">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={16} />
                <input 
                  placeholder="Search item or type..." 
                  className="pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold w-full md:w-64 outline-none focus:ring-2 focus:ring-teal-500/50 transition-all" 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                />
              </div>
              <div className="relative group">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={16} />
                <input 
                  type="date"
                  title="Filter by specific date"
                  className="pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold w-full outline-none focus:ring-2 focus:ring-teal-500/50 transition-all text-white" 
                  value={filterDate} 
                  onChange={e => setFilterDate(e.target.value)} 
                />
                {filterDate && (
                    <button onClick={() => setFilterDate('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                        <X size={14}/>
                    </button>
                )}
              </div>
              <button className="flex items-center gap-2 px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                <Download size={16}/> Export Excel
              </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {groupedLogs.map((day, dayIdx) => (
            <div key={day.date} className={`rounded-[2rem] border-2 shadow-sm overflow-hidden animate-in slide-in-from-bottom duration-500 ${getDayColor(dayIdx)}`}>
              {/* Day Header */}
              <div className="px-8 py-5 border-b border-inherit flex flex-col md:flex-row justify-between items-center gap-4 bg-white/30">
                <div className="flex items-center gap-4">
                  <div className="px-5 py-2 bg-white rounded-2xl border border-inherit shadow-sm">
                    <p className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-0.5">Date</p>
                    <p className="text-sm font-black">{day.date}</p>
                  </div>
                  <div className="px-5 py-2 bg-white rounded-2xl border border-inherit shadow-sm">
                    <p className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-0.5">Wash By</p>
                    <div className="flex items-center gap-1.5">
                        <UserCheck size={14} className="text-teal-600"/>
                        <p className="text-sm font-black uppercase tracking-tighter">{day.washBy}</p>
                    </div>
                  </div>
                  <div className="px-5 py-2 bg-white rounded-2xl border border-inherit shadow-sm">
                    <p className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-0.5">Admin (Make By)</p>
                    <div className="flex items-center gap-1.5">
                        <User size={14} className="text-teal-600"/>
                        <p className="text-sm font-black uppercase tracking-tighter">{day.makeBy}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase opacity-60 tracking-widest flex items-center gap-1">
                        <ClipboardList size={14}/> Total {day.entries.length} Unique items recorded
                    </span>
                </div>
              </div>

              {/* Aggregated Items Table for the Day */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[900px]">
                  <thead className="text-[10px] font-black uppercase tracking-widest opacity-60 border-b border-inherit">
                    <tr>
                      <th className="px-10 py-4">Department</th>
                      <th className="px-10 py-4">Item Name</th>
                      <th className="px-10 py-4 text-center">Sent Total (প্রেরণ)</th>
                      <th className="px-10 py-4 text-center">Received Total (গ্রহণ)</th>
                      <th className="px-10 py-4 text-center">Pending Balance (অবশিষ্ট)</th>
                      <th className="px-10 py-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit/20">
                    {day.entries.map((entry) => {
                      const balance = entry.quantitySent - entry.quantityReceived;
                      return (
                        <tr key={entry.id} className="hover:bg-white/20 transition-colors group">
                          <td className="px-10 py-5">
                            <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase shadow-sm border ${
                              entry.type === 'Word' ? 'bg-blue-600 text-white border-blue-400' : 'bg-indigo-600 text-white border-indigo-400'
                            }`}>
                              {entry.type}
                            </span>
                          </td>
                          <td className="px-10 py-5 font-black text-slate-900 text-sm tracking-tight">{entry.itemName}</td>
                          <td className="px-10 py-5 text-center">
                            <span className={`px-4 py-1.5 rounded-xl font-black text-sm border ${entry.quantitySent > 0 ? 'bg-red-50 text-red-600 border-red-100' : 'text-slate-300 border-transparent'}`}>
                                {entry.quantitySent > 0 ? `-${entry.quantitySent}` : '0'}
                            </span>
                          </td>
                          <td className="px-10 py-5 text-center">
                            <span className={`px-4 py-1.5 rounded-xl font-black text-sm border ${entry.quantityReceived > 0 ? 'bg-green-50 text-green-600 border-green-100' : 'text-slate-300 border-transparent'}`}>
                                {entry.quantityReceived > 0 ? `+${entry.quantityReceived}` : '0'}
                            </span>
                          </td>
                          <td className="px-10 py-5 text-center">
                            <div className="flex flex-col items-center">
                                <span className={`text-xl font-black ${balance > 0 ? 'text-orange-600' : balance < 0 ? 'text-blue-600' : 'text-teal-600'}`}>
                                    {balance}
                                </span>
                                <span className="text-[9px] font-black uppercase opacity-40">Items</span>
                            </div>
                          </td>
                          <td className="px-10 py-5 text-center">
                            {isLoggedIn && (
                                <button 
                                    onClick={() => setWashLogs(washLogs.filter(w => !(w.date === entry.date && w.itemName === entry.itemName && w.type === entry.type)))}
                                    className="p-2 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                    title="Delete Aggregated Records"
                                >
                                    <Trash2 size={16}/>
                                </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          
          {groupedLogs.length === 0 && (
            <div className="py-24 text-center bg-white rounded-[2rem] border border-slate-200">
              <div className="w-24 h-24 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <Filter size={48}/>
              </div>
              <h3 className="text-2xl font-black text-slate-300 tracking-tight">No Wash Records Found</h3>
              <p className="text-slate-400 font-bold mt-2 uppercase text-xs tracking-widest">Aggregate view is empty for this filter</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wash;
