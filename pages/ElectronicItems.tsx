
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { 
  Tv, Search, Plus, Trash2, Edit2, 
  Download, LayoutGrid, X, 
  Monitor, Settings2, SlidersHorizontal,
  AirVent, MonitorPlay
} from 'lucide-react';
import { ElectronicItem, ElectronicStatus } from '../types';

const ElectronicItems: React.FC = () => {
  const { electronics, setElectronics, isLoggedIn } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    floor: '',
    cabinNo: '',
    acStatus: 'Working' as ElectronicStatus, // 'Working' implies AC, 'Not Available' implies Non-AC
    tvStatus: 'Working' as ElectronicStatus  // Same for TV
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("দয়া করে লগইন করুন।");

    if (editingId) {
      setElectronics(electronics.map(item => 
        item.id === editingId ? { ...item, ...formData } : item
      ));
      alert("সফলভাবে আপডেট করা হয়েছে!");
    } else {
      const exists = electronics.some(e => 
        e.floor.trim().toLowerCase() === formData.floor.trim().toLowerCase() && 
        e.cabinNo.trim().toLowerCase() === formData.cabinNo.trim().toLowerCase()
      );

      if (exists) {
        alert(`এই কেবিনটি (${formData.floor} - ${formData.cabinNo}) ইতিমধ্যে রেজিস্টার্ড আছে। অনুগ্রহ করে এডিট করুন।`);
        return;
      }

      const newItem: ElectronicItem = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        createdAt: new Date().toISOString()
      };
      setElectronics([newItem, ...electronics]);
      alert("কেবিনটি সফলভাবে লিস্টে যোগ করা হয়েছে।");
    }

    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      floor: '', 
      cabinNo: '', 
      acStatus: 'Working', 
      tvStatus: 'Working'
    });
  };

  const handleEdit = (item: ElectronicItem) => {
    setEditingId(item.id);
    setFormData({ 
      floor: item.floor, 
      cabinNo: item.cabinNo, 
      acStatus: item.acStatus, 
      tvStatus: item.tvStatus
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই রেকর্ডটি মুছে ফেলতে চান?")) {
      setElectronics(electronics.filter(e => e.id !== id));
    }
  };

  const aggregatedData = useMemo(() => {
    const floorGroups: { [key: string]: { 
      acCabins: string[], 
      nonAcCabins: string[],
      tvCabins: string[],
      nonTvCabins: string[]
    } } = {};

    electronics.forEach(item => {
      const f = item.floor.trim();
      const c = item.cabinNo.trim();
      
      if (!floorGroups[f]) {
        floorGroups[f] = { 
          acCabins: [], nonAcCabins: [],
          tvCabins: [], nonTvCabins: [] 
        };
      }

      // AC logic: Any status other than 'Not Available' is considered an AC Cabin
      if (item.acStatus !== 'Not Available') {
        floorGroups[f].acCabins.push(c);
      } else {
        floorGroups[f].nonAcCabins.push(c);
      }

      // TV logic: Same principle
      if (item.tvStatus !== 'Not Available') {
        floorGroups[f].tvCabins.push(c);
      } else {
        floorGroups[f].nonTvCabins.push(c);
      }
    });

    return Object.keys(floorGroups)
      .filter(f => f.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
      .map(floorName => ({
        floor: floorName,
        ...floorGroups[floorName]
      }));
  }, [electronics, searchTerm]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      <div className="bg-slate-900 p-8 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Settings2 size={120} />
        </div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="p-5 bg-teal-500 rounded-3xl shadow-lg shadow-teal-500/20">
            <Monitor size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight">Electronic Item Registry</h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
              <SlidersHorizontal size={14}/> Hospital Cabin Asset Management
            </p>
          </div>
        </div>
        <div className="flex gap-3 relative z-10">
          <button className="px-5 py-3 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all border border-white/10 backdrop-blur-md">
            <Download size={18} /> Export Data
          </button>
          {isLoggedIn && (
            <button 
              onClick={() => { resetForm(); setEditingId(null); setShowForm(true); }}
              className="px-6 py-3 bg-teal-500 hover:bg-teal-400 text-white rounded-2xl font-black text-xs flex items-center gap-2 transition-all shadow-xl shadow-teal-500/20"
            >
              <Plus size={20} /> Register Cabin Assets
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-2xl animate-in slide-in-from-top-4 duration-500 relative ring-8 ring-slate-50">
          <button onClick={() => setShowForm(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
            <X size={24}/>
          </button>
          
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1.5 h-8 bg-teal-500 rounded-full"></div>
            <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest">
              {editingId ? 'Edit Asset Data' : 'Asset Registry Form'}
            </h3>
          </div>

          <form onSubmit={handleSave} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Floor</label>
                    <input required placeholder="Ex: 2nd Floor..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-teal-500/10 outline-none transition-all" value={formData.floor} onChange={e => setFormData({...formData, floor: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Cabin No.</label>
                    <input required placeholder="Ex: 204..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-teal-500/10 outline-none transition-all" value={formData.cabinNo} onChange={e => setFormData({...formData, cabinNo: e.target.value})} />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-200 space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-teal-500 text-white rounded-2xl shadow-lg shadow-teal-500/20"><AirVent size={20}/></div>
                        <h4 className="text-xs font-black uppercase text-slate-800 tracking-widest">Item Name (AC / Non-AC)</h4>
                    </div>
                    <select className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500/20" value={formData.acStatus === 'Not Available' ? 'Non-AC' : 'AC'} onChange={e => setFormData({...formData, acStatus: e.target.value === 'AC' ? 'Working' : 'Not Available'})}>
                        <option value="AC">AC</option>
                        <option value="Non-AC">Non-AC</option>
                    </select>
                </div>

                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-200 space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-blue-500 text-white rounded-2xl shadow-lg shadow-blue-500/20"><Tv size={20}/></div>
                        <h4 className="text-xs font-black uppercase text-slate-800 tracking-widest">Item Name (TV / Non-TV)</h4>
                    </div>
                    <select className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20" value={formData.tvStatus === 'Not Available' ? 'Non-TV' : 'TV'} onChange={e => setFormData({...formData, tvStatus: e.target.value === 'TV' ? 'Working' : 'Not Available'})}>
                        <option value="TV">TV</option>
                        <option value="Non-TV">Non-TV</option>
                    </select>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
              <button type="button" onClick={() => setShowForm(false)} className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
              <button type="submit" className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-teal-600 transition-all shadow-xl shadow-slate-900/10 uppercase tracking-widest">
                {editingId ? 'Update Record' : 'Save Assets'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
              <div className="p-4 bg-slate-900 rounded-2xl text-white shadow-lg">
                  <LayoutGrid size={24}/>
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800">Electronic Items Registry Table</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Room Wise Asset Summary</p>
              </div>
          </div>
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search by floor name..." 
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-teal-500/10 outline-none transition-all shadow-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead className="bg-slate-900 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <tr>
                <th className="px-8 py-6 border-r border-white/5">Floor</th>
                <th className="px-8 py-6 border-r border-white/5 text-center text-teal-400">AC Cabin (Cabin no.)</th>
                <th className="px-8 py-6 border-r border-white/5 text-center text-slate-300">Non-AC Cabin (Cabin no.)</th>
                <th className="px-8 py-6 border-r border-white/5 text-center text-blue-400">TV Cabin (Cabin no.)</th>
                <th className="px-8 py-6 border-r border-white/5 text-center text-slate-300">Non-TV Cabin (Cabin no.)</th>
                <th className="px-8 py-6 border-r border-white/5 text-center text-teal-300">AC Remote</th>
                <th className="px-8 py-6 text-center text-blue-300">TV Remote</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {aggregatedData.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-all">
                  <td className="px-8 py-6 font-black text-slate-800 border-r border-slate-100 text-sm">{row.floor}</td>
                  
                  <td className="px-8 py-6 border-r border-slate-100 text-center">
                    <div className="flex flex-wrap gap-1 justify-center max-w-[200px] mx-auto">
                        {row.acCabins.map(c => <span key={c} className="bg-teal-50 text-teal-600 px-2 py-1 rounded-lg text-xs font-black">#{c}</span>)}
                        {row.acCabins.length === 0 && <span className="text-slate-200 italic">-</span>}
                    </div>
                  </td>

                  <td className="px-8 py-6 border-r border-slate-100 text-center">
                    <div className="flex flex-wrap gap-1 justify-center max-w-[200px] mx-auto">
                        {row.nonAcCabins.map(c => <span key={c} className="bg-slate-100 text-slate-400 px-2 py-1 rounded-lg text-xs font-bold">#{c}</span>)}
                        {row.nonAcCabins.length === 0 && <span className="text-slate-200 italic">-</span>}
                    </div>
                  </td>

                  <td className="px-8 py-6 border-r border-slate-100 text-center">
                    <div className="flex flex-wrap gap-1 justify-center max-w-[200px] mx-auto">
                        {row.tvCabins.map(c => <span key={c} className="bg-blue-50 text-blue-600 px-2 py-1 rounded-lg text-xs font-black">#{c}</span>)}
                        {row.tvCabins.length === 0 && <span className="text-slate-200 italic">-</span>}
                    </div>
                  </td>

                  <td className="px-8 py-6 border-r border-slate-100 text-center">
                    <div className="flex flex-wrap gap-1 justify-center max-w-[200px] mx-auto">
                        {row.nonTvCabins.map(c => <span key={c} className="bg-slate-100 text-slate-400 px-2 py-1 rounded-lg text-xs font-bold">#{c}</span>)}
                        {row.nonTvCabins.length === 0 && <span className="text-slate-200 italic">-</span>}
                    </div>
                  </td>

                  <td className="px-8 py-6 border-r border-slate-100 text-center">
                    <div className="flex flex-col items-center">
                        <span className="text-2xl font-black text-teal-600">{row.acCabins.length}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Pcs</span>
                    </div>
                  </td>

                  <td className="px-8 py-6 text-center">
                    <div className="flex flex-col items-center">
                        <span className="text-2xl font-black text-blue-600">{row.tvCabins.length}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Pcs</span>
                    </div>
                  </td>
                </tr>
              ))}
              {aggregatedData.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-8 py-32 text-center">
                    <div className="p-6 bg-slate-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6 text-slate-200">
                      <MonitorPlay size={40}/>
                    </div>
                    <h4 className="text-xl font-black text-slate-300 uppercase tracking-widest">No Electronic Data Registered</h4>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <h4 className="text-sm font-black uppercase tracking-widest">Registry Management (Admin)</h4>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Modify Individual Cabin Data</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-200">
              <tr>
                <th className="px-10 py-5">Floor</th>
                <th className="px-10 py-5">Cabin No.</th>
                <th className="px-10 py-5">AC Item</th>
                <th className="px-10 py-5">TV Item</th>
                <th className="px-10 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {electronics.filter(e => e.floor.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-10 py-5 font-bold text-slate-600 text-sm">{item.floor}</td>
                  <td className="px-10 py-5 font-black text-slate-800 text-sm">#{item.cabinNo}</td>
                  <td className="px-10 py-5">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${item.acStatus === 'Not Available' ? 'bg-slate-100 text-slate-400' : 'bg-teal-50 text-teal-600'}`}>
                        {item.acStatus === 'Not Available' ? 'Non-AC' : 'AC'}
                    </span>
                  </td>
                  <td className="px-10 py-5">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${item.tvStatus === 'Not Available' ? 'bg-slate-100 text-slate-400' : 'bg-blue-50 text-blue-600'}`}>
                        {item.tvStatus === 'Not Available' ? 'Non-TV' : 'TV'}
                    </span>
                  </td>
                  <td className="px-10 py-5">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {isLoggedIn && (
                        <>
                          <button onClick={() => handleEdit(item)} className="p-2 text-blue-400 hover:text-blue-600 transition-all">
                            <Edit2 size={18}/>
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-2 text-red-400 hover:text-red-600 transition-all">
                            <Trash2 size={18}/>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ElectronicItems;
