
import React, { useState, useMemo, useRef } from 'react';
import { ServiceRecord, Vehicle, ServiceStatus, Part, WorkshopSettings, Attachment } from '../types';
import {
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle2,
  Truck,
  ChevronDown,
  ExternalLink,
  ChevronRight,
  Edit,
  X,
  Save,
  Plus,
  Trash2,
  Wrench,
  Receipt,
  Mail,
  User,
  AlertTriangle,
  Camera,
  Image as ImageIcon,
  Eye
} from 'lucide-react';

interface Props {
  services: ServiceRecord[];
  vehicles: Vehicle[];
  updateStatus: (id: string, status: ServiceStatus) => void;
  updateService: (updatedService: ServiceRecord) => void;
  deleteService: (id: string) => void;
  settings: WorkshopSettings;
}

const ServiceRecords: React.FC<Props> = ({ services, vehicles, updateStatus, updateService, deleteService, settings }) => {
  const [filter, setFilter] = useState<string>('all');
  const [editingService, setEditingService] = useState<ServiceRecord | null>(null);
  const [newPart, setNewPart] = useState({ name: '', price: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewImage, setViewImage] = useState<string | null>(null);

  // Silme Onay State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    serviceId: string | null;
  }>({
    isOpen: false,
    serviceId: null
  });

  const filteredServices = services.filter(s => {
    if (filter === 'all') return true;
    return s.status === filter;
  });

  const getStatusColor = (status: ServiceStatus) => {
    switch (status) {
      case ServiceStatus.PENDING: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case ServiceStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-700 border-blue-200';
      case ServiceStatus.COMPLETED: return 'bg-green-100 text-green-700 border-green-200';
      case ServiceStatus.DELIVERED: return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: ServiceStatus) => {
    switch (status) {
      case ServiceStatus.PENDING: return <Clock size={16} />;
      case ServiceStatus.IN_PROGRESS: return <ChevronRight size={16} />;
      case ServiceStatus.COMPLETED: return <CheckCircle2 size={16} />;
      case ServiceStatus.DELIVERED: return <Truck size={16} />;
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeleteConfirm({ isOpen: true, serviceId: id });
  };

  const executeDelete = () => {
    if (deleteConfirm.serviceId) {
      deleteService(deleteConfirm.serviceId);
      setDeleteConfirm({ isOpen: false, serviceId: null });
    }
  };

  const sendEmail = (service: ServiceRecord, vehicle?: Vehicle) => {
    if (!vehicle?.ownerEmail) {
      alert("Bu müşterinin e-posta adresi kayıtlı değil.");
      return;
    }

    const subject = `${settings.workshopName} - Araç Servis Bilgilendirmesi (${vehicle.plate})`;
    const body = `Sayın ${vehicle.ownerName},

${vehicle.plate} plakalı ${vehicle.brand} ${vehicle.model} aracınızın servis kaydı güncellenmiştir.

Durum: ${service.status}
Şikayetiniz: ${service.complaint}
Yapılan İşlem: ${service.diagnosis || 'İnceleniyor'}
Toplam Tutar: ₺${service.totalCost.toLocaleString()}

Detaylı bilgi için servisimizle iletişime geçebilirsiniz.

Saygılarımızla,
${settings.workshopName}
İlgilenen Usta: ${service.mechanicName}
Tel: ${settings.phone}
Adres: ${settings.address}`;

    const mailtoLink = `mailto:${vehicle.ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoLink;
  };

  const handleAddPart = () => {
    if (editingService && newPart.name && newPart.price) {
      const part: Part = {
        id: `p_${Date.now()}`,
        name: newPart.name,
        price: parseFloat(newPart.price) || 0
      };
      const updatedParts = [...editingService.parts, part];
      const partTotal = updatedParts.reduce((acc, p) => acc + p.price, 0);
      setEditingService({
        ...editingService,
        parts: updatedParts,
        totalCost: partTotal + editingService.laborCost
      });
      setNewPart({ name: '', price: '' });
    }
  };

  const handleRemovePart = (partId: string) => {
    if (editingService) {
      const updatedParts = editingService.parts.filter(p => p.id !== partId);
      const partTotal = updatedParts.reduce((acc, p) => acc + p.price, 0);
      setEditingService({
        ...editingService,
        parts: updatedParts,
        totalCost: partTotal + editingService.laborCost
      });
    }
  };

  const handleLaborChange = (val: string) => {
    if (editingService) {
      const labor = parseFloat(val) || 0;
      const partTotal = editingService.parts.reduce((acc, p) => acc + p.price, 0);
      setEditingService({
        ...editingService,
        laborCost: labor,
        totalCost: partTotal + labor
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && editingService) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const newAttachment: Attachment = {
            id: `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: 'image',
            name: file.name,
            url: reader.result as string,
            date: new Date().toISOString()
          };

          setEditingService(prev => {
            if (!prev) return null;
            return {
              ...prev,
              attachments: [...(prev.attachments || []), newAttachment]
            };
          });
        };
        reader.readAsDataURL(file);
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    if (editingService) {
      setEditingService({
        ...editingService,
        attachments: (editingService.attachments || []).filter(a => a.id !== id)
      });
    }
  };

  const saveChanges = () => {
    if (editingService) {
      updateService(editingService);
      setEditingService(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Servis Kayıtları</h2>
          <p className="text-gray-500 text-sm">Devam eden ve geçmiş tüm tamir işlemleri.</p>
        </div>

        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-200 overflow-x-auto max-w-full scrollbar-hide">
          {['all', ...Object.values(ServiceStatus)].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${filter === s ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                }`}
            >
              {s === 'all' ? 'Tümü' : s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredServices.length > 0 ? (
          filteredServices.map((service) => {
            const vehicle = vehicles.find(v => v.id === service.vehicleId);
            return (
              <div key={service.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col md:flex-row gap-6 relative group">
                <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl min-w-[140px] border border-gray-100 h-fit">
                  <span className="px-3 py-1 bg-gray-900 text-white font-mono rounded text-sm border-2 border-gray-700 mb-2">
                    {vehicle?.plate.toUpperCase()}
                  </span>
                  <p className="text-xs font-bold text-gray-600 text-center">{vehicle?.brand} {vehicle?.model}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{new Date(service.entryDate).toLocaleDateString('tr-TR')}</p>

                  <div className="mt-3 pt-2 border-t border-gray-200 w-full flex items-center justify-center gap-1.5 text-blue-600">
                    <User size={12} />
                    <span className="text-[10px] font-black uppercase">{service.mechanicName || 'Usta Belirsiz'}</span>
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(service.status)}`}>
                        {getStatusIcon(service.status)}
                        <span>{service.status}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => sendEmail(service, vehicle)}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold"
                        title="Müşteriye Bilgi Maili Gönder"
                      >
                        <Mail size={16} className="pointer-events-none" />
                        <span className="hidden md:inline">Mail Gönder</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingService(service)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Detayları Düzenle"
                      >
                        <Edit size={18} className="pointer-events-none" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteClick(e, service.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Kaydı Sil"
                      >
                        <Trash2 size={18} className="pointer-events-none" />
                      </button>
                      <div className="text-lg font-bold text-gray-900 ml-4">₺{service.totalCost.toLocaleString()}</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Müşteri Şikayeti</h4>
                    <p className="text-sm text-gray-700 line-clamp-2">{service.complaint}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Usta Teşhisi / Yapılan İşlem</h4>
                    <p className="text-sm text-blue-800 bg-blue-50/50 p-2 rounded border border-blue-100/50 italic">{service.diagnosis || 'İnceleniyor...'}</p>
                  </div>

                  {/* Liste Görünümü Fotoğraf Şeridi */}
                  {service.attachments && service.attachments.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <ImageIcon size={12} />
                        Fotoğraflar ({service.attachments.length})
                      </h4>
                      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {service.attachments.map((att) => (
                          <div
                            key={att.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setViewImage(att.url);
                            }}
                            className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-gray-200 cursor-zoom-in hover:opacity-80 transition-opacity group"
                          >
                            <img src={att.url} alt={att.name} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {service.parts.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100 mt-2">
                      {service.parts.map(p => (
                        <span key={p.id} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                          {p.name} (₺{p.price})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-center space-y-2 min-w-[180px]">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Durum Güncelle</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.values(ServiceStatus).map((status) => (
                      <button
                        key={status}
                        onClick={() => updateStatus(service.id, status)}
                        className={`text-[10px] p-2 rounded-lg font-bold border transition-all ${service.status === status
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200'
                          }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-100">
            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="text-gray-300" size={32} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Kayıt Bulunamadı</h3>
            <p className="text-gray-500 text-sm">Seçili kriterlerde servis kaydı mevcut değil.</p>
          </div>
        )}
      </div>

      {/* Silme Onay Modalı */}
      {deleteConfirm.isOpen && deleteConfirm.serviceId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Kaydı Sil</h3>
              <p className="text-gray-600 mb-6 text-sm">
                Bu servis kaydını kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm({ isOpen: false, serviceId: null })}
                  className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all text-sm"
                >
                  Vazgeç
                </button>
                <button
                  onClick={executeDelete}
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-200 transition-all text-sm"
                >
                  Evet, Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Büyük Resim Görüntüleme Modalı (Lightbox) */}
      {viewImage && (
        <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setViewImage(null)}>
          <button className="absolute top-6 right-6 text-white p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors">
            <X size={28} />
          </button>
          <img
            src={viewImage}
            alt="Full view"
            className="max-w-full max-h-[90vh] rounded-lg shadow-2xl object-contain animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

      {/* Servis Detay Düzenleme Modalı */}
      {editingService && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Wrench size={18} className="text-blue-600" />
                  Servis Kaydını Düzenle
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {vehicles.find(v => v.id === editingService.vehicleId)?.plate} - {vehicles.find(v => v.id === editingService.vehicleId)?.brand}
                </p>
              </div>
              <button onClick={() => setEditingService(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase">Sorumlu Usta</label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  value={editingService.mechanicName}
                  onChange={e => setEditingService({ ...editingService, mechanicName: e.target.value })}
                >
                  {settings.mechanics.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase">Resmi Teşhis / Yapılan İşlem</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  value={editingService.diagnosis}
                  onChange={e => setEditingService({ ...editingService, diagnosis: e.target.value })}
                  placeholder="Araçta ne yapıldı?"
                />
              </div>

              {/* Fotoğraflar Bölümü */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                  <Camera size={14} />
                  Ekler / Fotoğraflar
                </label>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {(editingService.attachments || []).map(img => (
                    <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 group cursor-pointer" onClick={() => setViewImage(img.url)}>
                      <img src={img.url} className="w-full h-full object-cover" alt="attachment" />
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setViewImage(img.url)} className="bg-white/20 hover:bg-white/40 text-white p-1.5 rounded-full backdrop-blur-sm">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => removeAttachment(img.id)} className="bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                  <label className="flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors group">
                    <Plus size={24} className="text-gray-400 group-hover:text-blue-500" />
                    <span className="text-[10px] text-gray-500 font-bold mt-1 group-hover:text-blue-600">Ekle</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-500 uppercase">Parça Listesi</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Parça Adı"
                    className="flex-[2] px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none"
                    value={newPart.name}
                    onChange={e => setNewPart({ ...newPart, name: e.target.value })}
                  />
                  <input
                    type="number"
                    placeholder="Fiyat"
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none"
                    value={newPart.price}
                    onChange={e => setNewPart({ ...newPart, price: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={handleAddPart}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                  >
                    <Plus size={20} />
                  </button>
                </div>

                <div className="bg-gray-50 rounded-xl border border-gray-100 overflow-hidden">
                  <table className="w-full text-xs">
                    <tbody className="divide-y divide-gray-200">
                      {editingService.parts.length > 0 ? (
                        editingService.parts.map(p => (
                          <tr key={p.id}>
                            <td className="px-4 py-2 text-gray-700">{p.name}</td>
                            <td className="px-4 py-2 text-right font-bold">₺{p.price.toLocaleString()}</td>
                            <td className="px-4 py-2 text-right">
                              <button type="button" onClick={() => handleRemovePart(p.id)} className="text-red-400 hover:text-red-600">
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td className="px-4 py-4 text-center text-gray-400 italic">Parça eklenmedi.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">İşçilik Ücreti (₺)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold"
                    value={editingService.laborCost}
                    onChange={e => handleLaborChange(e.target.value)}
                  />
                </div>
                <div className="bg-gray-900 text-white p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Receipt size={20} className="text-blue-400" />
                    <span className="text-xs font-bold uppercase text-gray-400">Toplam</span>
                  </div>
                  <span className="text-xl font-black">₺{editingService.totalCost.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all text-sm"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={saveChanges}
                  className="flex-[2] px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 flex items-center justify-center gap-2 transition-all text-sm"
                >
                  <Save size={18} />
                  Değişiklikleri Kaydet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceRecords;
