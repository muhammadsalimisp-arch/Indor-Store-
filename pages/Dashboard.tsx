
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Package, TrendingUp, TrendingDown, AlertCircle, Shirt } from 'lucide-react';
import { useStore } from '../store';

const Dashboard: React.FC = () => {
  const { products, transactions, washLogs } = useStore();

  const totalProducts = products.length;
  const today = new Date().toISOString().split('T')[0];
  const todayTransactions = transactions.filter(t => t.date === today);
  const todaySold = todayTransactions.filter(t => t.type === 'sold').reduce((acc, curr) => acc + curr.quantity, 0);
  const todayPurchase = todayTransactions.filter(t => t.type === 'purchase').reduce((acc, curr) => acc + curr.quantity, 0);
  const lowStockCount = products.filter(p => p.quantity <= p.minStock).length;

  const pendingWash = washLogs.reduce((acc, curr) => acc + (curr.quantitySent - curr.quantityReceived), 0);

  const chartData = products.slice(0, 10).map(p => ({
    name: p.name,
    stock: p.quantity,
    min: p.minStock
  }));

  const stats = [
    { label: 'Total Products', value: totalProducts, icon: <Package className="text-blue-500" />, color: 'bg-blue-50' },
    { label: 'Today Sold', value: todaySold, icon: <TrendingUp className="text-red-500" />, color: 'bg-red-50' },
    { label: 'Today Purchase', value: todayPurchase, icon: <TrendingDown className="text-green-500" />, color: 'bg-green-50' },
    { label: 'Pending Wash', value: pendingWash, icon: <Shirt className="text-teal-500" />, color: 'bg-teal-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className={`${stat.color} p-6 rounded-2xl border border-white/50 shadow-sm flex items-center justify-between`}>
            <div>
              <p className="text-slate-500 text-sm font-medium mb-1">{stat.label}</p>
              <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-sm">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Stock Level Inventory</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="stock" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.stock <= entry.min ? '#ef4444' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Critical Alerts</h3>
          <div className="space-y-4">
            {products.filter(p => p.quantity <= p.minStock).slice(0, 5).map(p => (
              <div key={p.id} className="p-4 bg-red-50 rounded-xl border border-red-100 flex items-center gap-4">
                <div className="p-2 bg-white rounded-lg text-red-500">
                  <AlertCircle size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{p.name}</p>
                  <p className="text-xs text-red-600 font-medium">Stock: {p.quantity} {p.unit}</p>
                </div>
              </div>
            ))}
            {lowStockCount === 0 && (
              <div className="text-center py-10">
                <div className="inline-block p-4 rounded-full bg-teal-50 text-teal-600 mb-4">
                  <Package size={32} />
                </div>
                <p className="text-slate-500 font-medium">Inventory Healthy</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
