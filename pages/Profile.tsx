
import React, { useState, useRef } from 'react';
import { useStore } from '../store';
import { User as UserIcon, Phone, Calendar, Briefcase, Hash, Camera, Trash2, Edit, Save, X, Mail, MapPin, Key } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, setUser, isLoggedIn } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    employeeId: user?.employeeId || '',
    joiningDate: user?.joiningDate || '',
    department: user?.department || '',
    position: user?.position || '',
    dob: user?.dob || '',
    email: user?.email || '',
    address: user?.address || '',
    avatar: user?.avatar || ''
  });

  if (!isLoggedIn) return <div className="p-12 text-center text-slate-400 italic">Please login to view profile.</div>;

  const handleSave = () => {
    if (user) {
      const updatedUser = {
        ...user,
        ...formData
      };
      setUser(updatedUser);
      setIsEditing(false);
      alert("প্রোফাইল সফলভাবে আপডেট করা হয়েছে!");
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      employeeId: user?.employeeId || '',
      joiningDate: user?.joiningDate || '',
      department: user?.department || '',
      position: user?.position || '',
      dob: user?.dob || '',
      email: user?.email || '',
      address: user?.address || '',
      avatar: user?.avatar || ''
    });
    setIsEditing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    // In a real app, we'd check the current password. 
    // Here we'll just check if the user is authenticated and if new passwords match.
    if (passwords.new !== passwords.confirm) {
      alert("New passwords do not match!");
      return;
    }

    if (passwords.new.length < 4) {
      alert("Password must be at least 4 characters.");
      return;
    }

    const updatedUser = { ...user, password: passwords.new };
    setUser(updatedUser);
    setIsResettingPassword(false);
    setPasswords({ current: '', new: '', confirm: '' });
    alert("পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="h-40 bg-gradient-to-r from-teal-500 to-slate-900"></div>
        <div className="px-8 pb-8 -mt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl bg-white p-2 shadow-xl border border-slate-100 overflow-hidden">
                <img 
                  src={formData.avatar || user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`} 
                  className="w-full h-full object-cover rounded-2xl bg-slate-100" 
                  alt="Profile"
                />
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-2 right-2 p-2 bg-white rounded-xl shadow-lg text-teal-600 border border-teal-50 hover:scale-110 transition-transform"
              >
                <Camera size={18} />
              </button>
            </div>
            
            <div className="flex-1 mb-2">
              {isEditing ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                  <input 
                    className="w-full md:w-2/3 p-2 text-2xl font-black text-slate-800 border-b-2 border-teal-500 outline-none bg-slate-50 rounded-t-lg"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              ) : (
                <>
                  <h2 className="text-3xl font-black text-slate-800">{user?.name}</h2>
                  <p className="text-teal-600 font-black uppercase tracking-widest text-xs">{user?.role}</p>
                </>
              )}
            </div>

            <div className="flex gap-2 mb-2">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-200 transition-all"
                  >
                    <X size={14} /> Cancel
                  </button>
                  <button 
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-2 bg-teal-600 text-white rounded-xl font-bold text-xs hover:bg-teal-700 transition-all shadow-lg shadow-teal-900/20"
                  >
                    <Save size={14} /> Save Changes
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setIsResettingPassword(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs hover:bg-indigo-100 transition-all"
                  >
                    <Key size={14} /> Change Password
                  </button>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-200 transition-all"
                  >
                    <Edit size={14} /> Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
             {/* Employee Identity Column */}
             <div className="space-y-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Employee Identity</h3>
                <div className="space-y-4">
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><Hash size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Employee ID</p>
                        {isEditing ? (
                          <input 
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.employeeId}
                            onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.employeeId || 'PR-STORE-001'}</p>
                        )}
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><Mail size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Email Address</p>
                        {isEditing ? (
                          <input 
                            type="email"
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.email || 'Not Provided'}</p>
                        )}
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><Phone size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Phone Number</p>
                        {isEditing ? (
                          <input 
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.phone || '+880 1XXX-XXXXXX'}</p>
                        )}
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><MapPin size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Address</p>
                        {isEditing ? (
                          <input 
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.address}
                            onChange={(e) => setFormData({...formData, address: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.address || 'Not Provided'}</p>
                        )}
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><Calendar size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Date of Birth</p>
                        {isEditing ? (
                          <input 
                            type="date"
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.dob}
                            onChange={(e) => setFormData({...formData, dob: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.dob || 'Not Set'}</p>
                        )}
                      </div>
                   </div>
                </div>
             </div>

             {/* Professional Role Column */}
             <div className="space-y-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Professional Role</h3>
                <div className="space-y-4">
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><Briefcase size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Department</p>
                        {isEditing ? (
                          <input 
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.department}
                            onChange={(e) => setFormData({...formData, department: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.department || 'Indoor Store / Inventory'}</p>
                        )}
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><UserIcon size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Position</p>
                        {isEditing ? (
                          <input 
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.position}
                            onChange={(e) => setFormData({...formData, position: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.position || 'Manager'}</p>
                        )}
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all"><Calendar size={18}/></div>
                      <div className="flex-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Joining Date</p>
                        {isEditing ? (
                          <input 
                            type="date"
                            className="w-full p-1 font-bold text-slate-700 border-b border-slate-200 outline-none focus:border-teal-500"
                            value={formData.joiningDate}
                            onChange={(e) => setFormData({...formData, joiningDate: e.target.value})}
                          />
                        ) : (
                          <p className="font-bold text-slate-700">{user?.joiningDate || 'Jan 1, 2024'}</p>
                        )}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      {isResettingPassword && (
        <div className="bg-indigo-50 p-8 rounded-3xl border border-indigo-100 shadow-sm animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-indigo-900 flex items-center gap-2"><Key size={20}/> Change Account Password</h3>
            <button onClick={() => setIsResettingPassword(false)} className="text-indigo-400 hover:text-indigo-600"><X size={20}/></button>
          </div>
          <form onSubmit={handlePasswordReset} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-1">Current Password</label>
              <input 
                required 
                type="password" 
                className="w-full p-3 bg-white border border-indigo-100 rounded-xl text-sm font-bold outline-none"
                value={passwords.current}
                onChange={e => setPasswords({...passwords, current: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-1">New Password</label>
              <input 
                required 
                type="password" 
                className="w-full p-3 bg-white border border-indigo-100 rounded-xl text-sm font-bold outline-none"
                value={passwords.new}
                onChange={e => setPasswords({...passwords, new: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-1">Confirm New Password</label>
              <input 
                required 
                type="password" 
                className="w-full p-3 bg-white border border-indigo-100 rounded-xl text-sm font-bold outline-none"
                value={passwords.confirm}
                onChange={e => setPasswords({...passwords, confirm: e.target.value})}
              />
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button type="submit" className="px-10 py-3 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-900/10">
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-red-50 p-8 rounded-3xl border border-red-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 text-red-900"><Trash2 size={48}/></div>
        <h3 className="text-lg font-black text-red-900 mb-2 flex items-center gap-2">Danger Zone</h3>
        <p className="text-red-700 text-sm mb-6 font-medium">Proceed with extreme caution. Deleting this account will remove all administrative access permanently.</p>
        <button className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-black text-xs hover:bg-red-700 transition-all shadow-lg shadow-red-900/10 uppercase tracking-widest">Delete Administrator Account</button>
      </div>
    </div>
  );
};

export default Profile;
