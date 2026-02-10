
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Vehicle, ServiceRecord } from '../types';
import { Search, Edit2, X, Save, Car, User, Phone, Mail, Trash2, History, Clock, AlertTriangle } from 'lucide-react';

interface Props {
  vehicles: Vehicle[];
  services: ServiceRecord[];
  updateVehicle: (v: Vehicle) => void;
  deleteVehicle: (id: string) => void;
}

const VehicleManagement: React.FC<Props> = ({ vehicles, services, updateVehicle, deleteVehicle }) => {
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [historyVehicle, setHistoryVehicle] = useState<{ vehicle: Vehicle; records: ServiceRecord[] } | null>(null);

  // Silme Onay State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    vehicle: Vehicle | null;
    relatedCount: number;
  }>({
    isOpen: false,
    vehicle: null,
    relatedCount: 0
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search');
    if (q) setSearchTerm(q);
  }, [location.search]);

  const filteredVehicles = vehicles.filter(v => {
    const search = searchTerm.toLowerCase().replace(/\s/g, '');
    const plate = (v.plate || '').toLowerCase().replace(/\s/g, '');
    const owner = (v.ownerName || '').toLowerCase();
    const brand = (v.brand || '').toLowerCase();
    const model = (v.model || '').toLowerCase();
    const email = (v.ownerEmail || '').toLowerCase();

    return plate.includes(search) ||
      owner.includes(search) ||
      brand.includes(search) ||
      model.includes(search) ||
      email.includes(search);
  });

  const showHistory = (vehicle: Vehicle) => {
    const vehicleRecords = services.filter(s => s.vehicleId === vehicle.id);
    setHistoryVehicle({ vehicle, records: vehicleRecords });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVehicle) {
      updateVehicle({
        ...editingVehicle,
        plate: editingVehicle.plate.toUpperCase()
      });
      setEditingVehicle(null);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, vehicle: Vehicle) => {
    e.stopPropagation();
    const relatedServicesCount = services.filter(s => s.vehicleId === vehicle.id).length;
    setDeleteConfirm({
      isOpen: true,
      vehicle: vehicle,
      relatedCount: relatedServicesCount
    });
  };

  const executeDelete = () => {
    if (deleteConfirm.vehicle) {
      deleteVehicle(deleteConfirm.vehicle.id);
      setDeleteConfirm({ isOpen: false, vehicle: null, relatedCount: 0 });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Araç Envanteri</h2>
          <p className="text-gray-500 text-sm">Servisimize kayıtlı toplam {vehicles.length} araç bulunuyor.</p>
        </div>
        <div className="w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Plaka veya isim ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-72 shadow-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
        <table className="w-full text-left min-w-[600px] lg:min-w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-4 lg:px-6 py-4 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Plaka</th>
              <th className="px-4 lg:px-6 py-4 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Marka / Model</th>
              <th className="px-4 lg:px-6 py-4 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Sahibi</th>
              <th className="px-4 lg:px-6 py-4 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">İletişim</th>
              <th className="px-4 lg:px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right whitespace-nowrap">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredVehicles.length > 0 ? (
              filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-gray-900 text-white font-mono rounded text-sm border-2 border-gray-700 whitespace-nowrap">
                      {vehicle.plate.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900">{vehicle.brand} {vehicle.model}</div>
                    <div className="text-xs text-gray-500">{vehicle.year}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-700">{vehicle.ownerName || '-'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">{vehicle.ownerPhone || '-'}</div>
                    <div className="text-xs text-blue-600 font-medium">{vehicle.ownerEmail || ''}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-1">
                      <button
                        type="button"
                        onClick={() => showHistory(vehicle)}
                        className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                        title="Servis Geçmişi"
                      >
                        <History size={18} className="pointer-events-none" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingVehicle(vehicle)}
                        className="p-2 text-gray-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 transition-colors"
                        title="Bilgileri Düzenle"
                      >
                        <Edit2 size={18} className="pointer-events-none" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteClick(e, vehicle)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        title="Aracı Sil"
                      >
                        <Trash2 size={18} className="pointer-events-none" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center text-gray-400 italic">
                  {searchTerm ? 'Eşleşen araç bulunamadı.' : 'Henüz araç kaydı yapılmamış.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Silme Onay Modalı */}
      {deleteConfirm.isOpen && deleteConfirm.vehicle && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={32} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Aracı Silmek Üzeresiniz</h3>
              <p className="text-gray-600 mb-6">
                <span className="font-bold text-gray-900">{deleteConfirm.vehicle.plate}</span> plakalı aracı silmek istediğinize emin misiniz?
              </p>

              {deleteConfirm.relatedCount > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6 text-left">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={20} className="text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-red-700 text-sm">Dikkat: Bağlı Kayıtlar Var!</p>
                      <p className="text-red-600 text-xs mt-1">
                        Bu araca ait <span className="font-bold">{deleteConfirm.relatedCount} adet servis kaydı</span> bulunmaktadır. Aracı sildiğinizde bu kayıtlar da kalıcı olarak silinecektir.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm({ isOpen: false, vehicle: null, relatedCount: 0 })}
                  className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all"
                >
                  Vazgeç
                </button>
                <button
                  onClick={executeDelete}
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-200 transition-all"
                >
                  Evet, Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Geçmiş Modalı */}
      {historyVehicle && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <History size={18} className="text-blue-600" />
                Servis Geçmişi: {historyVehicle.vehicle.plate}
              </h3>
              <button onClick={() => setHistoryVehicle(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
              {historyVehicle.records.length > 0 ? (
                historyVehicle.records.map(record => (
                  <div key={record.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-gray-400" />
                        <span className="text-xs font-bold text-gray-500">{new Date(record.entryDate).toLocaleDateString('tr-TR')}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-bold uppercase">{record.status}</span>
                      </div>
                      <span className="font-bold text-gray-900 text-sm">₺{record.totalCost.toLocaleString()}</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-800 mb-1">{record.diagnosis || 'Arıza Tespiti Yapılmamış'}</p>
                    <p className="text-xs text-gray-500 italic">"{record.complaint}"</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-gray-400 italic">Bu araca ait geçmiş kayıt bulunamadı.</div>
              )}
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50 text-right">
              <button onClick={() => setHistoryVehicle(null)} className="px-6 py-2 bg-white border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-100 transition-all text-sm">Kapat</button>
            </div>
          </div>
        </div>
      )}

      {/* Düzenleme Modalı */}
      {editingVehicle && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Edit2 size={18} className="text-amber-500" />
                Araç Bilgilerini Düzenle
              </h3>
              <button onClick={() => setEditingVehicle(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Plaka</label>
                  <div className="relative">
                    <Car className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm font-mono font-bold"
                      value={editingVehicle.plate}
                      onChange={e => setEditingVehicle({ ...editingVehicle, plate: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Yıl</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    value={editingVehicle.year}
                    onChange={e => setEditingVehicle({ ...editingVehicle, year: parseInt(e.target.value) || 2024 })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Marka</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    value={editingVehicle.brand}
                    onChange={e => setEditingVehicle({ ...editingVehicle, brand: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Model</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    value={editingVehicle.model}
                    onChange={e => setEditingVehicle({ ...editingVehicle, model: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Sahibi (Ad Soyad)</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    value={editingVehicle.ownerName}
                    onChange={e => setEditingVehicle({ ...editingVehicle, ownerName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Telefon</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      value={editingVehicle.ownerPhone}
                      onChange={e => setEditingVehicle({ ...editingVehicle, ownerPhone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">E-posta</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      value={editingVehicle.ownerEmail}
                      onChange={e => setEditingVehicle({ ...editingVehicle, ownerEmail: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingVehicle(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all text-sm"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 flex items-center justify-center gap-2 transition-all text-sm"
                >
                  <Save size={18} />
                  Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleManagement;
