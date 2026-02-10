
import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle, ServiceRecord, ServiceStatus, Part, Attachment } from '../types';
import {
  Car,
  User,
  Phone,
  Wrench,
  Plus,
  Sparkles,
  Loader2,
  Save,
  ChevronRight,
  Trash2,
  Receipt,
  Clock,
  ClipboardCheck,
  Info,
  Search,
  Check,
  Mail,
  UserCheck,
  Camera,
  Image as ImageIcon,
  X,
  UploadCloud,
  Eye
} from 'lucide-react';
import { getAIDiagnosis } from '../services/geminiService';

interface AIFault {
  title: string;
  description: string;
  checkPoints: string[];
  estimatedDuration: string;
}

interface AIResult {
  possibleFaults: AIFault[];
  suggestedParts: string[];
  mechanicAdvice: string;
}

interface Props {
  vehicles: Vehicle[];
  addVehicle: (v: Vehicle) => void;
  addService: (s: ServiceRecord) => void;
  mechanics: string[];
}

const NewServiceForm: React.FC<Props> = ({ vehicles, addVehicle, addService, mechanics }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [isNewVehicle, setIsNewVehicle] = useState(true);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const [vehicleSearchTerm, setVehicleSearchTerm] = useState('');
  const [viewImage, setViewImage] = useState<string | null>(null);

  // Form State
  const [vehicleData, setVehicleData] = useState<Partial<Vehicle>>({
    plate: '', brand: '', model: '', year: new Date().getFullYear(), ownerName: '', ownerPhone: '', ownerEmail: ''
  });

  const [serviceData, setServiceData] = useState({
    complaint: '', diagnosis: '', laborCost: 0, mechanicName: mechanics[0] || ''
  });

  // Parts State
  const [parts, setParts] = useState<Part[]>([]);
  const [newPart, setNewPart] = useState({ name: '', price: '' });

  // Attachments State
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  // Filtered Vehicles for Search
  const filteredVehicles = useMemo(() => {
    if (!vehicleSearchTerm) return [];
    return vehicles.filter(v =>
      v.plate.toLowerCase().includes(vehicleSearchTerm.toLowerCase()) ||
      v.ownerName.toLowerCase().includes(vehicleSearchTerm.toLowerCase()) ||
      v.brand.toLowerCase().includes(vehicleSearchTerm.toLowerCase())
    ).slice(0, 5); // Limit to top 5 results
  }, [vehicles, vehicleSearchTerm]);

  const addPart = () => {
    if (newPart.name && newPart.price) {
      const part: Part = {
        id: `p_${Date.now()}`,
        name: newPart.name,
        price: parseFloat(newPart.price) || 0
      };
      setParts([...parts, part]);
      setNewPart({ name: '', price: '' });
    }
  };

  const removePart = (id: string) => {
    setParts(parts.filter(p => p.id !== id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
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
          setAttachments(prev => [...prev, newAttachment]);
        };
        reader.readAsDataURL(file);
      });
    }
    // Reset inputs
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const totalPartsCost = useMemo(() => {
    return parts.reduce((acc, p) => acc + p.price, 0);
  }, [parts]);

  const totalServiceCost = totalPartsCost + serviceData.laborCost;

  const handleAIAnalysis = async () => {
    if (!serviceData.complaint) return;
    setLoadingAI(true);
    try {
      const vInfo = `${vehicleData.brand} ${vehicleData.model} (${vehicleData.year})`;
      const result = await getAIDiagnosis(serviceData.complaint, vInfo);
      setAiResult(result);
    } catch (err) {
      console.error(err);
      alert('AI Analizi sırasında bir hata oluştu. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = () => {
    const vId = isNewVehicle ? `v_${Date.now()}` : vehicleData.id!;

    if (isNewVehicle) {
      addVehicle({
        ...vehicleData as Vehicle,
        id: vId,
        plate: vehicleData.plate!.toUpperCase()
      });
    }

    const newRecord: ServiceRecord = {
      id: `s_${Date.now()}`,
      vehicleId: vId,
      mechanicName: serviceData.mechanicName,
      entryDate: new Date().toISOString(),
      complaint: serviceData.complaint,
      diagnosis: serviceData.diagnosis || (aiResult?.possibleFaults[0]?.title || ''),
      status: ServiceStatus.PENDING,
      parts: parts,
      attachments: attachments,
      laborCost: serviceData.laborCost,
      totalCost: totalServiceCost
    };

    addService(newRecord);
    navigate('/services');
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">

      {/* Kayıt Adımları İlerleme Çubuğu */}
      <div className="mb-6 space-y-4">
        <h2 className="text-xl lg:text-2xl font-bold text-gray-900 px-4 lg:px-0">Yeni Servis Kaydı</h2>

        <div className="bg-white rounded-2xl p-1 lg:p-2 shadow-sm border border-gray-100 flex relative overflow-hidden mx-4 lg:mx-0">
          {/* Alt Çizgi */}
          <div className="absolute bottom-0 left-0 h-1 bg-blue-50 w-full"></div>
          <div
            className="absolute bottom-0 left-0 h-1 bg-blue-600 transition-all duration-500 ease-in-out"
            style={{ width: step === 1 ? '50%' : '100%' }}
          ></div>

          {/* 1. Adım: Araç Seçimi */}
          <div
            className={`flex-1 flex items-center justify-center gap-2 lg:gap-3 py-3 lg:py-4 rounded-xl transition-all relative z-10 cursor-default ${step === 1 ? 'bg-blue-50/50' : ''
              }`}
          >
            <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-xs lg:text-sm font-bold transition-all ${step >= 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-105 lg:scale-110' : 'bg-gray-200 text-gray-500'
              }`}>
              {step > 1 ? <Check size={16} /> : '1'}
            </div>
            <div className="flex flex-col">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>Adım 1</span>
              <span className={`font-bold text-[11px] lg:text-sm ${step >= 1 ? 'text-gray-900' : 'text-gray-400'}`}>Araç Seçimi</span>
            </div>
          </div>

          {/* Ok İkonu */}
          <div className="flex items-center text-gray-300">
            <ChevronRight size={20} />
          </div>

          {/* 2. Adım: İş Emri */}
          <div
            className={`flex-1 flex items-center justify-center gap-2 lg:gap-3 py-3 lg:py-4 rounded-xl transition-all relative z-10 cursor-default ${step === 2 ? 'bg-blue-50/50' : ''
              }`}
          >
            <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-xs lg:text-sm font-bold transition-all ${step >= 2 ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-105 lg:scale-110' : 'bg-gray-200 text-gray-500'
              }`}>
              2
            </div>
            <div className="flex flex-col">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>Adım 2</span>
              <span className={`font-bold text-[11px] lg:text-sm ${step >= 2 ? 'text-gray-900' : 'text-gray-400'}`}>İş Emri</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        {step === 1 && (
          <div className="p-8 space-y-6">
            <div className="flex space-x-4 mb-6">
              <button
                onClick={() => setIsNewVehicle(true)}
                className={`flex-1 py-3 px-4 rounded-xl font-medium border-2 transition-all ${isNewVehicle ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-500'}`}
              >
                Yeni Araç Kaydı
              </button>
              <button
                onClick={() => setIsNewVehicle(false)}
                className={`flex-1 py-3 px-4 rounded-xl font-medium border-2 transition-all ${!isNewVehicle ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-500'}`}
              >
                Kayıtlı Araç Ara
              </button>
            </div>

            {isNewVehicle ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Plaka</label>
                  <div className="relative">
                    <Car className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="34 ABC 123"
                      value={vehicleData.plate}
                      onChange={e => setVehicleData({ ...vehicleData, plate: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Marka</label>
                  <input
                    type="text"
                    placeholder="Örn: Toyota"
                    value={vehicleData.brand}
                    onChange={e => setVehicleData({ ...vehicleData, brand: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Model</label>
                  <input
                    type="text"
                    placeholder="Örn: Corolla"
                    value={vehicleData.model}
                    onChange={e => setVehicleData({ ...vehicleData, model: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Yıl</label>
                  <input
                    type="number"
                    value={vehicleData.year}
                    onChange={e => setVehicleData({ ...vehicleData, year: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Müşteri Adı</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="Ad Soyad"
                      value={vehicleData.ownerName}
                      onChange={e => setVehicleData({ ...vehicleData, ownerName: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Telefon</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="05xx..."
                      value={vehicleData.ownerPhone}
                      onChange={e => setVehicleData({ ...vehicleData, ownerPhone: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-gray-700">E-posta Adresi (Bilgilendirme İçin)</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      placeholder="orn@email.com"
                      value={vehicleData.ownerEmail}
                      onChange={e => setVehicleData({ ...vehicleData, ownerEmail: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Plaka, isim veya model yazarak arayın..."
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none shadow-inner"
                    value={vehicleSearchTerm}
                    onChange={(e) => setVehicleSearchTerm(e.target.value)}
                  />
                </div>

                {vehicleSearchTerm && filteredVehicles.length > 0 && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <p className="text-xs font-bold text-gray-400 uppercase ml-2">Arama Sonuçları</p>
                    {filteredVehicles.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => {
                          setVehicleData(v);
                          setVehicleSearchTerm('');
                        }}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${vehicleData.id === v.id
                          ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                          : 'border-gray-100 bg-white hover:border-blue-300 hover:shadow-md'
                          }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className="bg-gray-900 text-white font-mono px-3 py-1.5 rounded-lg border-2 border-gray-700 text-sm shadow-sm">
                            {v.plate}
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-gray-900">{v.brand} {v.model}</p>
                            <p className="text-xs text-gray-500">{v.ownerName} • {v.ownerEmail || v.ownerPhone}</p>
                          </div>
                        </div>
                        {vehicleData.id === v.id && <Check className="text-blue-600" size={20} />}
                      </button>
                    ))}
                  </div>
                )}

                {vehicleSearchTerm && filteredVehicles.length === 0 && (
                  <div className="text-center py-10 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    <p className="text-gray-400 text-sm italic">Aradığınız kriterlerde bir araç bulunamadı.</p>
                  </div>
                )}

                {!vehicleSearchTerm && !vehicleData.id && (
                  <div className="text-center py-10 bg-blue-50/30 rounded-2xl border border-blue-100">
                    <Search className="mx-auto text-blue-300 mb-2" size={32} />
                    <p className="text-blue-600 font-medium text-sm">Hızlıca araç bulmak için yukarıya yazmaya başlayın.</p>
                  </div>
                )}

                {vehicleData.id && (
                  <div className="p-5 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl text-white shadow-xl shadow-blue-200 animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-200 opacity-80">Seçilen Araç</span>
                        <h4 className="text-2xl font-black mt-1">{vehicleData.plate}</h4>
                        <p className="font-bold text-blue-100 opacity-90">{vehicleData.brand} {vehicleData.model} ({vehicleData.year})</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">{vehicleData.ownerName}</p>
                        <p className="text-xs text-blue-200">{vehicleData.ownerEmail || vehicleData.ownerPhone}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-6">
              <button
                onClick={() => setStep(2)}
                disabled={!vehicleData.plate}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 disabled:bg-gray-300 active:scale-95"
              >
                <span>İş Emri Bilgilerine Geç</span>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="p-8 space-y-8">
            {/* Usta Seçimi */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <UserCheck size={18} className="text-blue-600" />
                Araba ile İlgilenecek Usta
              </label>
              <div className="flex flex-wrap gap-3">
                {mechanics.map((m) => (
                  <button
                    key={m}
                    onClick={() => setServiceData({ ...serviceData, mechanicName: m })}
                    className={`px-6 py-3 rounded-xl text-sm font-bold border-2 transition-all ${serviceData.mechanicName === m
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md shadow-blue-100'
                      : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
                      }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Şikayet ve Fotoğraflar */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Müşteri Şikayeti</label>
                <textarea
                  rows={3}
                  placeholder="Araçtaki sorunları detaylıca yazınız (örn: frene basınca ses geliyor, çekişten düştü...)"
                  value={serviceData.complaint}
                  onChange={e => setServiceData({ ...serviceData, complaint: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                ></textarea>
              </div>

              {/* Fotoğraf Yükleme Alanı */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Camera size={18} className="text-blue-600" />
                  Fotoğraflar ve Ekler (İsteğe Bağlı)
                </label>
                <div className="p-4 bg-gray-50 border border-dashed border-gray-300 rounded-xl hover:bg-blue-50/30 transition-colors group relative">
                  <div className="flex flex-col items-center justify-center w-full h-48">
                    <div className="bg-white p-3 rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
                      <ImageIcon className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
                    </div>
                    <p className="mb-1 text-sm text-gray-500 text-center px-4">
                      <span className="font-semibold">Fotoğraf yükleyin veya çekin</span>
                    </p>
                    <p className="text-xs text-gray-400 mb-4 text-center">Araç hasarı, parça veya fatura (PNG, JPG)</p>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl shadow-sm hover:border-blue-400 hover:text-blue-600 hover:shadow-md transition-all flex items-center gap-2"
                      >
                        <UploadCloud size={16} />
                        Dosya Seç
                      </button>

                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className="px-5 py-2.5 bg-blue-600 border border-blue-600 text-white text-sm font-bold rounded-xl shadow-sm hover:bg-blue-700 hover:shadow-md transition-all flex items-center gap-2"
                      >
                        <Camera size={16} />
                        Fotoğraf Çek
                      </button>
                    </div>
                  </div>

                  {/* Standart Dosya Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                  />

                  {/* Kamera Input - capture="environment" arka kamerayı zorlar */}
                  <input
                    ref={cameraInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileUpload}
                  />
                </div>

                {attachments.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 animate-in fade-in slide-in-from-top-2">
                    {attachments.map((file) => (
                      <div key={file.id} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 shadow-sm cursor-pointer" onClick={() => setViewImage(file.url)}>
                        <img src={file.url} alt="preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAttachment(file.id);
                            }}
                            className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] p-1 truncate px-2">
                          {file.name}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Bölümü */}
              <div className="flex justify-between items-center bg-indigo-50 p-5 rounded-2xl border border-indigo-100">
                <div className="flex items-center space-x-3">
                  <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-200 text-white">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-indigo-900 text-sm">AI Uzman Teşhis Sistemi</h4>
                    <p className="text-xs text-indigo-600 font-medium">Gemini ile teknik analiz, kontrol noktaları ve süre tahmini.</p>
                  </div>
                </div>
                <button
                  onClick={handleAIAnalysis}
                  disabled={loadingAI || !serviceData.complaint}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all disabled:bg-gray-300 flex items-center space-x-2 shadow-md hover:shadow-lg active:scale-95"
                >
                  {loadingAI ? <Loader2 size={18} className="animate-spin" /> : <span>Analizi Başlat</span>}
                </button>
              </div>

              {aiResult && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {aiResult.possibleFaults.map((fault, i) => (
                      <div key={i} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-2 bg-indigo-50 text-indigo-600 rounded-bl-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <Info size={16} />
                        </div>
                        <h5 className="font-bold text-gray-900 mb-2 pr-6">{fault.title}</h5>
                        <p className="text-xs text-gray-500 mb-4 leading-relaxed">{fault.description}</p>

                        <div className="space-y-3">
                          <div>
                            <div className="flex items-center space-x-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">
                              <ClipboardCheck size={14} />
                              <span>Kontrol Noktaları</span>
                            </div>
                            <ul className="space-y-1.5">
                              {fault.checkPoints.map((cp, idx) => (
                                <li key={idx} className="text-[11px] text-gray-600 flex items-start space-x-2">
                                  <span className="mt-1 w-1 h-1 bg-indigo-400 rounded-full flex-shrink-0" />
                                  <span>{cp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex items-center space-x-2 pt-2 border-t border-gray-50">
                            <Clock size={14} className="text-amber-500" />
                            <span className="text-[11px] font-bold text-gray-600">Tahmini Süre: </span>
                            <span className="text-[11px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{fault.estimatedDuration}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 bg-blue-50/50 border border-blue-100 rounded-2xl">
                      <h5 className="font-bold text-xs uppercase text-blue-600 mb-3 flex items-center space-x-1.5">
                        <Wrench size={14} />
                        <span>Değişmesi Muhtemel Parçalar</span>
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {aiResult.suggestedParts.map((p, i) => (
                          <span key={i} className="px-2.5 py-1 bg-white border border-blue-200 text-blue-700 text-[11px] font-semibold rounded-lg shadow-sm">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="p-5 bg-purple-50 border border-purple-100 rounded-2xl">
                      <h5 className="font-bold text-xs uppercase text-purple-600 mb-2 flex items-center space-x-1.5">
                        <Sparkles size={14} />
                        <span>Usta Notu & Teknik Tavsiye</span>
                      </h5>
                      <p className="text-xs text-purple-900 leading-relaxed italic">"{aiResult.mechanicAdvice}"</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Parça Giriş Bölümü */}
            <div className="space-y-4 pt-6 border-t border-gray-100">
              <div className="flex items-center space-x-2 mb-2">
                <Wrench size={18} className="text-blue-600" />
                <h4 className="font-bold text-gray-900">Kullanılan Parçalar ve Ücretler</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <input
                    type="text"
                    placeholder="Parça Adı (Örn: Yağ Filtresi)"
                    value={newPart.name}
                    onChange={e => setNewPart({ ...newPart, name: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Fiyat (₺)"
                    value={newPart.price}
                    onChange={e => setNewPart({ ...newPart, price: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <button
                    onClick={addPart}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl shadow-md transition-all active:scale-95"
                  >
                    <Plus size={24} />
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl border border-gray-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 text-gray-600 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-bold">Parça</th>
                      <th className="px-4 py-2.5 text-right font-bold">Birim Fiyat</th>
                      <th className="px-4 py-2.5 text-center font-bold w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {parts.length > 0 ? (
                      parts.map((p) => (
                        <tr key={p.id} className="hover:bg-white transition-colors">
                          <td className="px-4 py-2 text-gray-800">{p.name}</td>
                          <td className="px-4 py-2 text-right font-medium text-gray-900">₺{p.price.toLocaleString()}</td>
                          <td className="px-4 py-2 text-center">
                            <button onClick={() => removePart(p.id)} className="text-red-400 hover:text-red-600 p-1 transition-colors">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-4 py-10 text-center text-gray-400 italic">
                          Henüz parça eklenmedi.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  {parts.length > 0 && (
                    <tfoot className="bg-white border-t border-gray-200">
                      <tr>
                        <td className="px-4 py-2.5 font-bold text-gray-600">Parça Toplamı</td>
                        <td className="px-4 py-2.5 text-right font-bold text-blue-600">₺{totalPartsCost.toLocaleString()}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            {/* Teşhis ve İşçilik */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-100">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Resmi Teşhis / Yapılan İşlem</label>
                <input
                  type="text"
                  placeholder="Saptanan ana arıza veya uygulama"
                  value={serviceData.diagnosis}
                  onChange={e => setServiceData({ ...serviceData, diagnosis: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">İşçilik Ücreti (₺)</label>
                <div className="relative">
                  <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="number"
                    placeholder="0"
                    value={serviceData.laborCost}
                    onChange={e => setServiceData({ ...serviceData, laborCost: parseInt(e.target.value) || 0 })}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Özet ve Kaydet */}
            <div className="pt-6 border-t border-gray-100">
              <div className="bg-gray-900 text-white p-4 lg:p-6 rounded-2xl shadow-2xl flex flex-col lg:flex-row justify-between items-center gap-6 mb-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-900/40">
                    <Receipt size={28} />
                  </div>
                  <div>
                    <p className="text-gray-400 text-[10px] uppercase font-bold tracking-widest mb-1">Hesaplanan Toplam Tutar</p>
                    <h3 className="text-3xl lg:text-4xl font-black tracking-tight">₺{totalServiceCost.toLocaleString()}</h3>
                  </div>
                </div>
                <div className="flex items-center justify-around lg:justify-end w-full lg:w-auto lg:space-x-10 text-sm lg:border-l lg:border-gray-800 lg:pl-8">
                  <div className="text-center">
                    <p className="text-gray-500 text-xs mb-1">Usta</p>
                    <p className="font-bold text-blue-400">{serviceData.mechanicName || 'Seçilmedi'}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500 text-xs mb-1">Parça + İşçilik</p>
                    <p className="font-bold text-blue-400">₺{totalServiceCost.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-2xl transition-all"
                >
                  Geri Dön
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center space-x-2 active:scale-[0.98]"
                >
                  <Save size={20} />
                  <span>Servis Kaydını Tamamla</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Büyük Resim Görüntüleme Modalı */}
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
    </div>
  );
};

export default NewServiceForm;
