
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Hospital, User, Lock, AlertCircle, Loader2 } from 'lucide-react';

const SignIn: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser, admins } = useStore();
  const navigate = useNavigate();

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      // Find the admin in our list
      const admin = admins.find(a => a.username === username);

      // Check if admin exists and password matches
      if (admin && admin.password === password) {
        setUser(admin);
        navigate('/');
      } else {
        // Fallback for legacy hardcoded credentials if they aren't in the admin list for some reason
        const isSalim = username === 'Md Salim' && password === '2580';
        const isShahadat = username === 'Shahadat' && password === '1234';

        if (isSalim || isShahadat) {
          const fallbackAdmin = admins.find(a => a.username === username) || { 
            id: username === 'Md Salim' ? '1' : '2', 
            username, 
            name: username, 
            role: username === 'Md Salim' ? 'Super Admin' : 'Admin' as any,
            password: password
          };
          setUser(fallbackAdmin);
          navigate('/');
        } else {
          setError('Invalid login credentials. Access denied.');
          setLoading(false);
        }
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black">
      <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-teal-500 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-teal-500/20"><Hospital size={40} /></div>
            <h1 className="text-3xl font-black text-white mb-1 tracking-tight">Prime Hospital Ltd</h1>
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.2em]">Indoor Store Management</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input required className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:ring-2 focus:ring-teal-500/50 transition-all placeholder:text-slate-600" placeholder="Enter username" value={username} onChange={e => setUsername(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input required type="password" className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:ring-2 focus:ring-teal-500/50 transition-all placeholder:text-slate-600" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
            </div>

            {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-xs flex items-center gap-2"><AlertCircle size={14} /> {error}</div>}

            <button type="submit" disabled={loading} className="w-full py-4 bg-teal-500 hover:bg-teal-400 text-white rounded-2xl font-black text-lg shadow-xl shadow-teal-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all">
              {loading ? <Loader2 className="animate-spin" size={24}/> : 'SIGN IN'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
             <button onClick={() => navigate('/')} className="text-slate-500 text-sm font-bold hover:text-white transition-colors uppercase tracking-widest text-[10px]">Continue as Guest</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
