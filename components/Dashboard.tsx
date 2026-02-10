
import React from 'react';
import { 
  Users, 
  Car, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  AlertCircle 
} from 'lucide-react';
import { Vehicle, ServiceRecord, ServiceStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  vehicles: Vehicle[];
  services: ServiceRecord[];
}

const Dashboard: React.FC<Props> = ({ vehicles, services }) => {
  const activeServices = services.filter(s => s.status !== ServiceStatus.DELIVERED);
  
  // Sadece bugünün tarihine sahip ve tamamlanmış (COMPLETED) veya teslim edilmiş (DELIVERED) işleri say
  const today = new Date().toISOString().split('T')[0];
  const completedToday = services.filter(s => {
    const isFinished = s.status === ServiceStatus.COMPLETED || s.status === ServiceStatus.DELIVERED;
    if (!isFinished) return false;
    
    // Eğer çıkış tarihi varsa onu kontrol et, yoksa (eski kayıtlar için) giriş tarihine bakabiliriz veya saymayabiliriz.
    // Burada güvenli olması için exitDate varsa onu kullanıyoruz.
    return s.exitDate && s.exitDate.startsWith(today);
  }).length;

  const inProgress = services.filter(s => s.status === ServiceStatus.IN_PROGRESS).length;
  const pending = services.filter(s => s.status === ServiceStatus.PENDING).length;

  const totalRevenue = services.reduce((acc, s) => acc + s.totalCost, 0);

  const statusData = [
    { name: 'Beklemede', value: pending, color: '#FCD34D' },
    { name: 'Tamirde', value: inProgress, color: '#60A5FA' },
    { name: 'Tamamlandı', value: completedToday, color: '#34D399' },
  ];

  const StatCard = ({ icon: Icon, label, value, colorClass }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClass}`}>
          <Icon size={24} />
        </div>
        <span className="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-1 rounded">Bugün</span>
      </div>
      <h3 className="text-gray-500 text-sm font-medium">{label}</h3>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Car} 
          label="Aktif Servisler" 
          value={activeServices.length} 
          colorClass="bg-blue-100 text-blue-600" 
        />
        <StatCard 
          icon={CheckCircle} 
          label="Bugün Bitenler" 
          value={completedToday} 
          colorClass="bg-green-100 text-green-600" 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Toplam Ciro" 
          value={`₺${totalRevenue.toLocaleString()}`} 
          colorClass="bg-purple-100 text-purple-600" 
        />
        <StatCard 
          icon={Users} 
          label="Kayıtlı Araçlar" 
          value={vehicles.length} 
          colorClass="bg-orange-100 text-orange-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-6">Servis Durum Dağılımı</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{fill: '#F9FAFB'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-6">Acil İşler</h3>
          <div className="space-y-4">
            {activeServices.length === 0 ? (
              <p className="text-gray-400 text-center py-8 italic">Aktif servis kaydı bulunmamaktadır.</p>
            ) : (
              activeServices.slice(0, 5).map(service => {
                const vehicle = vehicles.find(v => v.id === service.vehicleId);
                return (
                  <div key={service.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors border-l-4 border-blue-500">
                    <div className="mt-1">
                      <Clock size={16} className="text-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">{vehicle?.plate} - {vehicle?.brand} {vehicle?.model}</p>
                      <p className="text-xs text-gray-500 line-clamp-1">{service.complaint}</p>
                      <span className="inline-block mt-2 px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded uppercase">
                        {service.status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
