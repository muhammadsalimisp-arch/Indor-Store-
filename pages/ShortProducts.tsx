
import React from 'react';
import { useStore } from '../store';
import { AlertTriangle, ArrowUpCircle, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ShortProducts: React.FC = () => {
  const { products } = useStore();
  const navigate = useNavigate();
  const shortList = products.filter(p => p.quantity <= p.minStock);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-orange-50 p-6 rounded-2xl border border-orange-200 flex items-center gap-6">
        <div className="p-4 bg-orange-500 text-white rounded-2xl shadow-lg shadow-orange-200">
          <AlertTriangle size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-orange-900">Low Stock Alert</h2>
          <p className="text-orange-700 font-medium">Attention: The following items need immediate restocking.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {shortList.map(p => (
          <div key={p.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative group hover:border-orange-500 transition-all overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[9px] font-black rounded uppercase tracking-widest">Priority High</span>
                <h3 className="text-lg font-black text-slate-800 mt-1 leading-tight">{p.name}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{p.code}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-red-600">{p.quantity}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Current Stock</p>
              </div>
            </div>
            <div className="flex justify-between text-xs font-bold text-slate-500 mb-6">
              <span>Threshold: {p.minStock} {p.unit}</span>
              <span className="text-red-500">Needs {p.minStock * 2 - p.quantity}+</span>
            </div>
            <button onClick={() => navigate(`/purchase?productId=${p.id}`)} className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-black text-xs flex items-center justify-center gap-2 hover:bg-slate-800 active:scale-95 transition-all">
              <ArrowUpCircle size={16} /> Order Stock Now
            </button>
          </div>
        ))}
        {shortList.length === 0 && (
          <div className="col-span-full py-24 text-center">
            <div className="w-20 h-20 bg-teal-50 text-teal-500 rounded-full flex items-center justify-center mx-auto mb-6"><Package size={40}/></div>
            <h3 className="text-2xl font-black text-slate-800">Warehouse is Sufficient!</h3>
            <p className="text-slate-500">No items are currently below the minimum threshold.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShortProducts;
