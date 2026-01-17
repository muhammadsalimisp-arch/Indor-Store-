
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { GAS_TYPES } from '../constants';
// Added missing Database icon to the imports
import { 
  Activity, Wind, Clock, UserCheck, 
  Edit2, Save, X, BookOpen, MessageSquare, 
  Calendar, Search, Filter, Trash2, StickyNote,
  User, CheckCircle, Database
} from 'lucide-react';
import { BioMedicalLog, BioMedicalNote } from '../types';

const BioMedical: React.FC = () => {
  const { 
    bioLogs, setBioLogs, 
    bioNotes, setBioNotes,
    bioInventory, setBioInventory,
    user, isLoggedIn 
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  
  // Inventory Editing State
  const [editingInventory, setEditingInventory] = useState(false);
  const [tempInventory, setTempInventory] = useState([...bioInventory]);

  // Log Form State
  const [logForm, setLogForm] = useState({
    date: new Date().toISOString().split('T')[0],
    gasType: GAS_TYPES[0],
    perIn: 0,
    perOut: 0,
    inTime: '08:00',
    inPeriod: 'AM',
    outTime: '04:00',
    outPeriod: 'PM'
  });

  // Notebook Form State
  const [noteForm, setNoteForm] = useState({
    subject: '',
    content: ''
  });

  const handleSaveInventory = () => {
    setBioInventory(tempInventory);
    setEditingInventory(false);
    alert("ইনভেন্টরি সফলভাবে আপডেট করা হয়েছে!");
  };

  const handleSubmitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("লগইন করুন।");

    const newLog: BioMedicalLog = {
      id: Math.random().toString(36).substr(2, 9),
      date: logForm.date,
      gasType: logForm.gasType,
      perIn: Number(logForm.perIn),
      perOut: Number(logForm.perOut),
      inTime: `${logForm.inTime} ${logForm.inPeriod}`,
      outTime: `${logForm.outTime} ${logForm.outPeriod}`,
      receivedBy: user?.name || 'Admin'
    };

    setBioLogs([newLog, ...bioLogs]);
    setLogForm({ ...logForm, perIn: 0, perOut: 0 });
    alert("সফলভাবে রেকর্ড করা হয়েছে।");
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return alert("লগইন করুন।");
    if (!noteForm.subject || !noteForm.content) return alert("বিষয় এবং তথ্য পূরণ করুন।");

    const newNote: BioMedicalNote = {
      id: Math.random().toString(36).substr(2, 9),
      subject: noteForm.subject,
      content: noteForm.content,
      author: user?.name || 'Admin',
      createdAt: new Date().toISOString()
    };

    setBioNotes([newNote, ...bioNotes]);
    setNoteForm({ subject: '', content: '' });
    alert("নোট সফলভাবে সংরক্ষণ করা হয়েছে।");
  };

  const handleDeleteLog = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই রেকর্ডটি মুছে ফেলতে চান?")) {
      setBioLogs(bioLogs.filter(l => l.id !== id));
    }
  };

  // --- Grouping Logic for Table ---
  const groupedLogs = useMemo(() => {
    const filtered = bioLogs.filter(log => {
      const matchesSearch = log.gasType.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDate = filterDate ? log.date === filterDate : true;
      return matchesSearch && matchesDate;
    });

    const groups: { [key: string]: BioMedicalLog[] } = {};
    filtered.forEach(log => {
      if (!groups[log.date]) groups[log.date] = [];
      groups[log.date].push(log);
    });

    return Object.keys(groups)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map(date => ({
        date,
        entries: groups[date],
        makeBy: groups[date][0]?.receivedBy || 'Admin'
      }));
  }, [bioLogs, searchTerm, filterDate]);

  const dayColors = [
    'bg-teal-50 border-teal-200 text-teal-900',
    'bg-indigo-50 border-indigo-200 text-indigo-900',
    'bg-emerald-50 border-emerald-200 text-emerald-900',
    'bg-blue-50 border-blue-200 text-blue-900',
    'bg-slate-50 border-slate-200 text-slate-900'
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      
      {/* 1. Inventory Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <Database size={16}/> Bio-Medical Inventory
          </h3>
          {isLoggedIn && !editingInventory && (
            <button 
              onClick={() => { setTempInventory([...bioInventory]); setEditingInventory(true); }}
              className="px-4 py-1.5 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all"
            >
              <Edit2 size={12}/> Edit Inventory
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {(editingInventory ? tempInventory : bioInventory).map((item, idx) => (
            <div key={idx} className={`bg-white p-4 rounded-2xl border ${editingInventory ? 'border-teal-300 ring-2 ring-teal-500/10' : 'border-slate-200'} shadow-sm text-center relative transition-all overflow-hidden`}>
              <div className="absolute top-0 right-0 p-1 opacity-5 text-teal-900"><Wind size={32}/></div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter truncate mb-1">{item.name}</p>
              {editingInventory ? (
                <input 
                  type="number" 
                  className="w-full text-center text-xl font-black text-slate-800 bg-teal-50 rounded-lg outline-none border border-teal-100 p-1"
                  value={item.stock}
                  onChange={(e) => {
                    const next = [...tempInventory];
                    next[idx].stock = Number(e.target.value);
                    setTempInventory(next);
                  }}
                />
              ) : (
                <h4 className="text-xl font-black text-slate-800">{item.stock} <span className="text-[10px] font-normal text-slate-400">{item.unit}</span></h4>
              )}
            </div>
          ))}
        </div>

        {editingInventory && (
          <div className="flex justify-end gap-2 animate-in slide-in-from-right duration-300">
            <button onClick={() => setEditingInventory(false)} className="px-6 py-2 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
            <button onClick={handleSaveInventory} className="px-6 py-2 bg-teal-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-teal-500/20 flex items-center gap-2">
              <Save size={14}/> Save Changes
            </button>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 2. Movement Form */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm border-t-8 border-t-teal-500">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl">
                    <Activity size={24}/>
                </div>
                <div>
                    <h3 className="text-lg font-black text-slate-800">Cylinder Movement Log</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Daily In/Out Registry</p>
                </div>
            </div>
            {isLoggedIn ? (
              <form onSubmit={handleSubmitLog} className="space-y-5">
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Date</label>
                    <input required type="date" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-teal-500/20 outline-none" value={logForm.date} onChange={e => setLogForm({...logForm, date: e.target.value})} />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Gass Type</label>
                    <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" value={logForm.gasType} onChange={e => setLogForm({...logForm, gasType: e.target.value})}>
                    {GAS_TYPES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-[10px] font-black text-green-600 uppercase ml-1">Per In</label>
                    <input type="number" className="w-full p-4 bg-green-50/50 border border-green-100 rounded-2xl text-sm font-bold text-green-700 placeholder:text-green-300 outline-none focus:ring-2 focus:ring-green-500/20" placeholder="Qty In" value={logForm.perIn} onChange={e => setLogForm({...logForm, perIn: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-red-600 uppercase ml-1">Per Out</label>
                    <input type="number" className="w-full p-4 bg-red-50/50 border border-red-100 rounded-2xl text-sm font-bold text-red-700 placeholder:text-red-300 outline-none focus:ring-2 focus:ring-red-500/20" placeholder="Qty Out" value={logForm.perOut} onChange={e => setLogForm({...logForm, perOut: Number(e.target.value)})} />
                  </div>
                </div>
                
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Time In</label>
                      <div className="flex gap-1">
                        <input type="time" className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" value={logForm.inTime} onChange={e => setLogForm({...logForm, inTime: e.target.value})} />
                        <select className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black" value={logForm.inPeriod} onChange={e => setLogForm({...logForm, inPeriod: e.target.value})}>
                          <option>AM</option><option>PM</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Time Out</label>
                      <div className="flex gap-1">
                        <input type="time" className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" value={logForm.outTime} onChange={e => setLogForm({...logForm, outTime: e.target.value})} />
                        <select className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black" value={logForm.outPeriod} onChange={e => setLogForm({...logForm, outPeriod: e.target.value})}>
                          <option>AM</option><option>PM</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full py-4 bg-teal-600 text-white rounded-2xl font-black text-sm hover:bg-teal-700 transition-all shadow-xl shadow-teal-900/10 uppercase tracking-widest flex items-center justify-center gap-2">
                    <Save size={18}/> Record Movement
                </button>
              </form>
            ) : (
              <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <X size={32}/>
                  </div>
                  <p className="text-slate-400 font-bold italic">লগইন করুন</p>
              </div>
            )}
          </div>

          {/* 3. Notebook Section */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm border-t-8 border-t-indigo-500">
             <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <BookOpen size={24}/>
                </div>
                <div>
                    <h3 className="text-lg font-black text-slate-800">Admin Notebook</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Memo System</p>
                </div>
            </div>
            
            {isLoggedIn && (
                <form onSubmit={handleSaveNote} className="space-y-4 mb-8">
                    <input 
                        required 
                        placeholder="Subject..." 
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20"
                        value={noteForm.subject}
                        onChange={e => setNoteForm({...noteForm, subject: e.target.value})}
                    />
                    <textarea 
                        required
                        placeholder="Write your note here..." 
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium h-32 outline-none focus:ring-2 focus:ring-indigo-500/20"
                        value={noteForm.content}
                        onChange={e => setNoteForm({...noteForm, content: e.target.value})}
                    />
                    <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-900/10">
                        Save to Notebook
                    </button>
                </form>
            )}

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {bioNotes.map(note => (
                    <div key={note.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 group">
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="font-black text-slate-800 text-sm">{note.subject}</h4>
                            <span className="text-[9px] font-black bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded uppercase">{note.author}</span>
                        </div>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">{note.content}</p>
                        <div className="mt-3 pt-3 border-t border-slate-200/50 flex justify-between items-center">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter flex items-center gap-1"><Clock size={10}/> {new Date(note.createdAt).toLocaleString()}</span>
                            {isLoggedIn && (
                                <button onClick={() => setBioNotes(bioNotes.filter(n => n.id !== note.id))} className="text-slate-300 hover:text-red-500 transition-colors">
                                    <Trash2 size={14}/>
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                {bioNotes.length === 0 && (
                    <div className="text-center py-10">
                        <StickyNote size={40} className="mx-auto text-slate-200 mb-2"/>
                        <p className="text-slate-300 text-xs font-bold uppercase tracking-widest">Empty Notebook</p>
                    </div>
                )}
            </div>
          </div>
        </div>

        {/* 4. Grouped History Table */}
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 p-8 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
                <div className="flex items-center gap-5">
                    <div className="p-5 bg-teal-500 rounded-3xl shadow-lg shadow-teal-500/20">
                        <Activity size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black tracking-tight">Cylinder Movement History</h2>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Daily Records & Filtering System</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={16} />
                        <input 
                            placeholder="Search by Gas Type..." 
                            className="pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold w-full outline-none focus:ring-2 focus:ring-teal-500/50 transition-all" 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)} 
                        />
                    </div>
                    <div className="relative group">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={16} />
                        <input 
                            type="date"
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
                </div>
            </div>

            <div className="space-y-8">
                {groupedLogs.map((day, idx) => (
                    <div key={day.date} className={`rounded-[2rem] border-2 shadow-sm overflow-hidden animate-in slide-in-from-bottom duration-500 ${dayColors[idx % dayColors.length]}`}>
                        <div className="px-8 py-5 border-b border-inherit flex flex-col md:flex-row justify-between items-center gap-4 bg-white/30">
                            <div className="flex items-center gap-4">
                                <div className="px-6 py-2 bg-white rounded-2xl border border-inherit shadow-sm">
                                    <p className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-0.5">Record Date</p>
                                    <p className="text-sm font-black">{day.date}</p>
                                </div>
                                <div className="px-6 py-2 bg-white rounded-2xl border border-inherit shadow-sm">
                                    <p className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-0.5">Make By</p>
                                    <div className="flex items-center gap-1.5">
                                        <UserCheck size={14} className="text-teal-600"/>
                                        <p className="text-sm font-black uppercase tracking-tighter">{day.makeBy}</p>
                                    </div>
                                </div>
                            </div>
                            <span className="text-[10px] font-black uppercase opacity-60 tracking-widest flex items-center gap-1">
                                <Activity size={14}/> {day.entries.length} Movements Recorded
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[800px]">
                                <thead className="text-[10px] font-black uppercase tracking-widest opacity-60 border-b border-inherit bg-white/10">
                                    <tr>
                                        <th className="px-10 py-4">Gass Type</th>
                                        <th className="px-10 py-4 text-center">Per In</th>
                                        <th className="px-10 py-4 text-center">Per Out</th>
                                        <th className="px-10 py-4 text-center">Time In</th>
                                        <th className="px-10 py-4 text-center">Time Out</th>
                                        <th className="px-10 py-4 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-inherit/20">
                                    {day.entries.map((entry) => (
                                        <tr key={entry.id} className="hover:bg-white/30 transition-colors group">
                                            <td className="px-10 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                                                    <span className="font-black text-slate-800 text-sm tracking-tight">{entry.gasType}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-5 text-center">
                                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg font-black text-sm">+{entry.perIn}</span>
                                            </td>
                                            <td className="px-10 py-5 text-center">
                                                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-lg font-black text-sm">-{entry.perOut}</span>
                                            </td>
                                            <td className="px-10 py-5 text-center">
                                                <div className="flex flex-col items-center">
                                                    <span className="font-black text-slate-800">{entry.inTime.split(' ')[0]}</span>
                                                    <span className="text-[9px] font-black uppercase opacity-50">{entry.inTime.split(' ')[1]}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-5 text-center">
                                                <div className="flex flex-col items-center">
                                                    <span className="font-black text-slate-800">{entry.outTime.split(' ')[0]}</span>
                                                    <span className="text-[9px] font-black uppercase opacity-50">{entry.outTime.split(' ')[1]}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-5 text-center">
                                                {isLoggedIn && (
                                                    <button 
                                                        onClick={() => handleDeleteLog(entry.id)}
                                                        className="p-2 text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Trash2 size={16}/>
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

                {groupedLogs.length === 0 && (
                    <div className="py-24 text-center bg-white rounded-[2rem] border border-slate-200">
                        <div className="w-24 h-24 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Activity size={48}/>
                        </div>
                        <h3 className="text-2xl font-black text-slate-300">No Records Found</h3>
                        <p className="text-slate-400 font-bold mt-2 uppercase text-xs tracking-[0.2em]">Check filters or add new records</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default BioMedical;
