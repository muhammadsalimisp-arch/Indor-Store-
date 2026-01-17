
import React, { useState } from 'react';
import { useStore } from '../store';
import { UserPlus, UserX, ShieldCheck, Shield, Key } from 'lucide-react';

const Admin: React.FC = () => {
  const { admins, setAdmins, user } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ username: '', name: '', role: 'Admin' as any, employeeId: '' });

  const isSuper = user?.role === 'Super Admin';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuper) return alert("Only Super Admin can add admins.");
    
    const newAdmin = { 
      id: Math.random().toString(36).substr(2, 9), 
      ...formData,
      password: '1234' // Default password for new admins
    };
    
    setAdmins([...admins, newAdmin]);
    setShowForm(false);
    setFormData({ username: '', name: '', role: 'Admin', employeeId: '' });
    alert("New admin added. Default Password: 1234");
  };

  const handleResetPassword = (adminId: string) => {
    if (!isSuper) return;
    if (window.confirm("Are you sure you want to reset this admin's password to '1234'?")) {
      setAdmins(admins.map(a => a.id === adminId ? { ...a, password: '1234' } : a));
      alert("পাসওয়ার্ড রিসেট করে '1234' সেট করা হয়েছে।");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-black text-slate-800">Admin Panel Access</h2><p className="text-slate-500">Manage store access and security permissions.</p></div>
        {isSuper && (
          <button onClick={() => setShowForm(!showForm)} className="px-6 py-2 bg-teal-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-teal-900/10">
            <UserPlus size={18} /> New Admin
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-top-4">
          <input required placeholder="Username" className="p-2 border border-slate-200 rounded-lg text-sm" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
          <input required placeholder="Full Name" className="p-2 border border-slate-200 rounded-lg text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <input required placeholder="Employee ID" className="p-2 border border-slate-200 rounded-lg text-sm" value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})} />
          <button type="submit" className="py-2 bg-slate-900 text-white rounded-xl font-bold text-sm">Create Admin Account</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {admins.map(a => (
          <div key={a.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative group overflow-hidden hover:border-teal-500 transition-all">
             <div className={`absolute top-0 left-0 w-full h-1 ${a.role === 'Super Admin' ? 'bg-teal-500' : 'bg-slate-300'}`}></div>
             <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${a.role === 'Super Admin' ? 'bg-teal-50 text-teal-600' : 'bg-slate-50 text-slate-400'}`}>
                  {a.role === 'Super Admin' ? <ShieldCheck size={28}/> : <Shield size={28}/>}
                </div>
                <div><h4 className="font-bold text-slate-800">{a.name}</h4><p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{a.role}</p></div>
             </div>
             <div className="space-y-2 mb-6 text-xs font-bold text-slate-600">
                <div className="flex justify-between"><span>Username:</span><span className="text-slate-800">{a.username}</span></div>
                <div className="flex justify-between"><span>Employee ID:</span><span className="text-slate-800">{a.employeeId}</span></div>
             </div>
             {isSuper && a.role !== 'Super Admin' && (
               <div className="flex gap-2">
                 <button 
                  onClick={() => handleResetPassword(a.id)}
                  className="flex-1 py-1.5 bg-slate-50 text-slate-600 rounded-lg text-xs font-black border border-slate-100 flex items-center justify-center gap-1 hover:bg-slate-100 transition-all"
                >
                  <Key size={12}/> Reset PW
                </button>
                 <button onClick={() => setAdmins(admins.filter(item => item.id !== a.id))} className="flex-1 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-black border border-red-100 flex items-center justify-center gap-1 hover:bg-red-500 hover:text-white transition-all"><UserX size={12}/> Remove</button>
               </div>
             )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Admin;
