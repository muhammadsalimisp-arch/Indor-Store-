
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { 
  Calendar, User, MapPin, Search, Plus, 
  MessageCircle, AlertTriangle, Clock, X, 
  Trash2, Edit2, CheckCircle2, Info, 
  UserMinus, UserPlus, Briefcase, History
} from 'lucide-react';
import { Complain, StaffPost, DutyTime } from '../types';

const ComplainPage: React.FC = () => {
  const { complains, setComplains, isLoggedIn } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    floorName: '',
    cabinName: '',
    itemName: '',
    victimName: '',
    victimPost: 'আয়া' as StaffPost,
    victimDutyTime: 'সকাল' as DutyTime,
    complainantName: '',
    complainantPost: 'আয়া' as StaffPost,
    complainantDutyTime: 'সকাল' as DutyTime,
    note: '',
    adminRemarks: ''
  });

  const posts: StaffPost[] = ['আয়া', 'ক্লিনার', 'ওয়ার্ড বয়'];
  const dutyTimes: DutyTime[] = ['সকাল', 'বিকাল', 'নাইট'];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("দয়া করে লগইন করুন।");

    if (editingId) {
      setComplains(complains.map(c => 
        c.id === editingId ? { ...c, ...formData } : c
      ));
      alert("অভিযোগ আপডেট করা হয়েছে!");
    } else {
      const newComplain: Complain = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        status: 'Pending',
        createdAt: new Date().toISOString()
      };
      setComplains([newComplain, ...complains]);
      alert("অভিযোগটি সফলভাবে দাখিল করা হয়েছে।");
    }

    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      floorName: '', cabinName: '', itemName: '',
      victimName: '', victimPost: 'আয়া', victimDutyTime: 'সকাল',
      complainantName: '', complainantPost: 'আয়া', complainantDutyTime: 'সকাল',
      note: '', adminRemarks: ''
    });
  };

  const handleEdit = (c: Complain) => {
    setEditingId(c.id);
    setFormData({
      date: c.date,
      floorName: c.floorName, cabinName: c.cabinName, itemName: c.itemName,
      victimName: c.victimName, victimPost: c.victimPost, victimDutyTime: c.victimDutyTime,
      complainantName: c.complainantName, complainantPost: c.complainantPost, complainantDutyTime: c.complainantDutyTime,
      note: c.note, adminRemarks: c.adminRemarks
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই অভিযোগটি মুছে ফেলতে চান?")) {
      setComplains(complains.filter(c => c.id !== id));
    }
  };

  const updateStatus = (id: string, s: Complain['status']) => {
    if (!isLoggedIn) return;
    setComplains(complains.map(c => c.id === id ? { ...c, status: s } : c));
  };

  const handleRemarkUpdate = (id: string, remark: string) => {
    setComplains(complains.map(c => c.id === id ? { ...c, adminRemarks: remark } : c));
  };

  // Grouping logic by month
  const groupedComplains = useMemo(() => {
    const filtered = complains.filter(c => 
      c.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.victimName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.complainantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.floorName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const groups: { [key: string]: Complain[] } = {};
    filtered.forEach(c => {
      // Use the explicitly provided date for grouping
      const monthYear = new Date(c.date).toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!groups[monthYear]) groups[monthYear] = [];
      groups[monthYear].push(c);
    });

    return Object.entries(groups).sort((a, b) => {
        return new Date(b[1][0].date).getTime() - new Date(a[1][0].date).getTime();
    });
  }, [complains, searchTerm]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header */}
      <div className="bg-slate-900 p-8 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="p-5 bg-red-500 rounded-3xl shadow-lg shadow-red-500/20">
            <AlertTriangle size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight">Complaint Management</h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Lost Items & Official Allegations</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-red-400 transition-colors" size={18} />
            <input 
              placeholder="Search complains..." 
              className="pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold w-full md:w-64 outline-none focus:ring-2 focus:ring-red-500/50 transition-all text-white"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          {isLoggedIn && (
            <button 
              onClick={() => { resetForm(); setEditingId(null); setShowForm(true); }}
              className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs flex items-center gap-2 transition-all shadow-xl shadow-red-900/20"
            >
              <Plus size={20} /> New Complaint
            </button>
          )}
        </div>
      </div>

      {/* Form Overlay */}
      {showForm && (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-2xl animate-in slide-in-from-top-4 duration-500 relative ring-8 ring-slate-50">
          <button onClick={() => setShowForm(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
            <X size={24}/>
          </button>
          
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1.5 h-6 bg-red-500 rounded-full"></div>
            <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest">
              {editingId ? 'Edit Complaint Entry' : 'New Incident Report'}
            </h3>
          </div>

          <form onSubmit={handleSave} className="space-y-8">
            {/* Date, Location & Item */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Incident Date</label>
                    <input required type="date" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-red-500/10 outline-none transition-all" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Floor Name</label>
                    <input required placeholder="Ex: 2nd Floor..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-red-500/10 outline-none transition-all" value={formData.floorName} onChange={e => setFormData({...formData, floorName: e.target.value})} />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Cabin No.</label>
                    <input required placeholder="Ex: 205..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-red-500/10 outline-none transition-all" value={formData.cabinName} onChange={e => setFormData({...formData, cabinName: e.target.value})} />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Lost Item Name</label>
                    <input required placeholder="Ex: Mobile, BP Machine..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-red-500/10 outline-none transition-all" value={formData.itemName} onChange={e => setFormData({...formData, itemName: e.target.value})} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Victim Details */}
                <div className="p-6 bg-red-50/50 rounded-3xl border border-red-100 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <UserMinus size={18} className="text-red-500"/>
                        <h4 className="text-xs font-black uppercase text-red-700 tracking-widest">যিনি মালামাল হারিয়েছেন (Victim)</h4>
                    </div>
                    <div className="space-y-4">
                        <input required placeholder="Victim Name..." className="w-full p-4 bg-white border border-red-100 rounded-2xl text-sm font-bold outline-none" value={formData.victimName} onChange={e => setFormData({...formData, victimName: e.target.value})} />
                        <div className="grid grid-cols-2 gap-4">
                            <select className="p-4 bg-white border border-red-100 rounded-2xl text-xs font-bold outline-none" value={formData.victimPost} onChange={e => setFormData({...formData, victimPost: e.target.value as StaffPost})}>
                                {posts.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                            <select className="p-4 bg-white border border-red-100 rounded-2xl text-xs font-bold outline-none" value={formData.victimDutyTime} onChange={e => setFormData({...formData, victimDutyTime: e.target.value as DutyTime})}>
                                {dutyTimes.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Complainant Details */}
                <div className="p-6 bg-teal-50/50 rounded-3xl border border-teal-100 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <UserPlus size={18} className="text-teal-500"/>
                        <h4 className="text-xs font-black uppercase text-teal-700 tracking-widest">যিনি অভিযোগ করছেন (Complainant)</h4>
                    </div>
                    <div className="space-y-4">
                        <input required placeholder="Complainant Name..." className="w-full p-4 bg-white border border-teal-100 rounded-2xl text-sm font-bold outline-none" value={formData.complainantName} onChange={e => setFormData({...formData, complainantName: e.target.value})} />
                        <div className="grid grid-cols-2 gap-4">
                            <select className="p-4 bg-white border border-teal-100 rounded-2xl text-xs font-bold outline-none" value={formData.complainantPost} onChange={e => setFormData({...formData, complainantPost: e.target.value as StaffPost})}>
                                {posts.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                            <select className="p-4 bg-white border border-teal-100 rounded-2xl text-xs font-bold outline-none" value={formData.complainantDutyTime} onChange={e => setFormData({...formData, complainantDutyTime: e.target.value as DutyTime})}>
                                {dutyTimes.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Additional Note (বিবরণ)</label>
                <textarea 
                    placeholder="Write more details here..." 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium h-32 outline-none focus:ring-4 focus:ring-red-500/10 transition-all"
                    value={formData.note}
                    onChange={e => setFormData({...formData, note: e.target.value})}
                />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => setShowForm(false)} className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
              <button type="submit" className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10">
                {editingId ? 'Update Report' : 'Submit Official Report'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Complaints List Grouped by Month */}
      <div className="space-y-12">
        {groupedComplains.map(([month, monthComplains]) => (
          <div key={month} className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4 px-2">
                <div className="w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-red-500 shadow-sm">
                    <Calendar size={20}/>
                </div>
                <div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">{month}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{monthComplains.length} Incidents Recorded</p>
                </div>
                <div className="flex-1 h-px bg-slate-200 ml-4"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {monthComplains.map((c) => (
                <div key={c.id} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl hover:border-red-100 transition-all duration-300">
                  {/* Status Bar */}
                  <div className={`h-2 w-full ${
                    c.status === 'Solved' ? 'bg-teal-500' : c.status === 'Processing' ? 'bg-orange-500' : 'bg-red-500'
                  }`}></div>
                  
                  <div className="p-8 flex-1 space-y-6">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                                <MapPin size={10}/> {c.floorName} • #{c.cabinName}
                            </span>
                            <h4 className="text-xl font-black text-slate-800 tracking-tight">{c.itemName}</h4>
                        </div>
                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${
                            c.status === 'Solved' ? 'bg-teal-50 text-teal-600 border border-teal-100' : 
                            c.status === 'Processing' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 
                            'bg-red-50 text-red-600 border border-red-100'
                        }`}>
                            {c.status}
                        </span>
                    </div>

                    <div className="space-y-4">
                        {/* Accused Name Highlighted in Red */}
                        <div className="p-4 bg-red-50 rounded-2xl border border-red-100 relative overflow-hidden group/accused">
                            <UserMinus size={32} className="absolute -right-2 -bottom-2 text-red-500/10 rotate-12"/>
                            <p className="text-[9px] font-black text-red-400 uppercase tracking-widest mb-1">যিনি মালামাল হারিয়েছেন (Victim)</p>
                            <p className="text-base font-black text-red-600 uppercase tracking-tight">{c.victimName}</p>
                            <p className="text-[10px] font-bold text-red-400 mt-1">{c.victimPost} • {c.victimDutyTime} ডিউটি</p>
                        </div>

                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 relative">
                            <UserPlus size={32} className="absolute -right-2 -bottom-2 text-slate-200 rotate-12"/>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">যিনি অভিযোগ করছেন (Complainant)</p>
                            <p className="text-sm font-black text-slate-700 uppercase">{c.complainantName}</p>
                            <p className="text-[10px] font-bold text-slate-400 mt-1">{c.complainantPost} • {c.complainantDutyTime} ডিউটি</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <Info size={12}/> অতিরিক্ত নোট
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium line-clamp-3">
                            {c.note || "কোন বিবরণ প্রদান করা হয়নি।"}
                        </p>
                    </div>

                    {c.adminRemarks && (
                        <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                            <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-1 mb-1">
                                <History size={10}/> Admin Remarks
                            </p>
                            <p className="text-[11px] font-bold text-blue-700 italic">"{c.adminRemarks}"</p>
                        </div>
                    )}
                  </div>

                  {/* Actions (Admin Only) */}
                  {isLoggedIn && (
                    <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col gap-4">
                        <div className="flex gap-2">
                            <button 
                                onClick={() => updateStatus(c.id, 'Pending')}
                                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${c.status === 'Pending' ? 'bg-red-500 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}
                            >
                                Pending
                            </button>
                            <button 
                                onClick={() => updateStatus(c.id, 'Processing')}
                                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${c.status === 'Processing' ? 'bg-orange-500 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}
                            >
                                Processing
                            </button>
                            <button 
                                onClick={() => updateStatus(c.id, 'Solved')}
                                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${c.status === 'Solved' ? 'bg-teal-500 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}
                            >
                                Solved
                            </button>
                        </div>
                        
                        <div className="space-y-3">
                             <input 
                                placeholder="Add admin resolution remarks..." 
                                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-slate-900/10"
                                value={c.adminRemarks}
                                onChange={(e) => handleRemarkUpdate(c.id, e.target.value)}
                             />
                             <div className="flex justify-between items-center">
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(c)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"><Edit2 size={16}/></button>
                                    <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><Trash2 size={16}/></button>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 flex items-center justify-end gap-1">
                                        <Calendar size={10}/> Incident: {new Date(c.date).toLocaleDateString()}
                                    </p>
                                    <p className="text-[9px] font-bold text-slate-300 flex items-center justify-end gap-1">
                                        <Clock size={10}/> Recorded: {new Date(c.createdAt).toLocaleTimeString()}
                                    </p>
                                </div>
                             </div>
                        </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {groupedComplains.length === 0 && (
            <div className="py-32 text-center bg-white rounded-[3rem] border border-slate-200 shadow-sm">
                <div className="w-24 h-24 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MessageCircle size={48}/>
                </div>
                <h3 className="text-2xl font-black text-slate-300 tracking-tight">কোন অভিযোগ রেকর্ড পাওয়া যায়নি।</h3>
                <p className="text-slate-400 font-bold mt-2 uppercase text-xs tracking-widest italic">All clean! No active incident reports found.</p>
            </div>
        )}
      </div>

    </div>
  );
};

export default ComplainPage;
