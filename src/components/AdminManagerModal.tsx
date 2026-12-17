import React, { useState, useEffect } from 'react';
import { useCatalog } from '../context/CatalogContext';
import {
  MultiDayPackage,
  DailyQuadTour,
  SiteContent,
  DEFAULT_FALLBACK_IMAGE,
} from '../data/toursData';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  Database,
  Check,
  Lock,
  Compass,
  Zap,
  Save,
  ShieldCheck,
  KeyRound,
  ShieldAlert,
  Calendar,
  ArrowUp,
  ArrowDown,
  Globe,
  CheckCircle,
  Layers,
  RotateCcw,
} from 'lucide-react';

interface AdminManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'multiday' | 'atv' | 'content' | 'security';
  initialEditPackageId?: string;
  initialEditTourId?: string;
}

const cloneData = <T,>(data: T): T => JSON.parse(JSON.stringify(data));

export const AdminManagerModal: React.FC<AdminManagerModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'multiday',
  initialEditPackageId,
  initialEditTourId,
}) => {
  const {
    packages,
    tours,
    siteContent,
    dbStatus,
    updatePackage,
    addPackage,
    deletePackage,
    updateTour,
    addTour,
    deleteTour,
    updateSiteContent,
    updateAdminPassword,
    resetAdminPassword,
    resetToDefaults,
    logoutAdmin,
  } = useCatalog();

  const [activeTab, setActiveTab] = useState<'multiday' | 'atv' | 'content' | 'security'>(defaultTab);
  const [contentSubTab, setContentSubTab] = useState<'hero' | 'contact' | 'reviews' | 'faqs'>('hero');

  // Estados de edición para Paquetes Multidía
  const [editingPackage, setEditingPackage] = useState<MultiDayPackage | null>(null);
  const [isCreatingPackage, setIsCreatingPackage] = useState(false);

  // Estados de edición para Tours Diarios en Cuadrones
  const [editingTour, setEditingTour] = useState<DailyQuadTour | null>(null);
  const [isCreatingTour, setIsCreatingTour] = useState(false);

  // Borrador editable de Contenido Web
  const [contentDraft, setContentDraft] = useState<SiteContent>(() => cloneData(siteContent));

  // Estados para Cambio de Clave y notificaciones
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Sincronizar pestaña e ítem seleccionado cada vez que se abre el modal o cambian los props
  useEffect(() => {
    if (!isOpen) return;

    setActiveTab(defaultTab);
    setContentDraft(cloneData(siteContent));

    if (defaultTab === 'multiday' && initialEditPackageId) {
      const foundPkg = packages.find((p) => p.id === initialEditPackageId);
      setEditingPackage(foundPkg ? cloneData(foundPkg) : null);
      setIsCreatingPackage(false);
      setEditingTour(null);
      setIsCreatingTour(false);
    } else if (defaultTab === 'atv' && initialEditTourId) {
      const foundTour = tours.find((t) => t.id === initialEditTourId);
      setEditingTour(foundTour ? cloneData(foundTour) : null);
      setIsCreatingTour(false);
      setEditingPackage(null);
      setIsCreatingPackage(false);
    } else {
      setEditingPackage(null);
      setEditingTour(null);
      setIsCreatingPackage(false);
      setIsCreatingTour(false);
    }
  }, [isOpen, defaultTab, initialEditPackageId, initialEditTourId]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setSaveSuccessMsg(msg);
    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 4500);
  };

  // Guardar paquete e itinerario directamente en la base de datos
  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPackage) return;

    const cleanedPkg: MultiDayPackage = {
      ...editingPackage,
      includes: editingPackage.includes.map((s) => s.trim()).filter(Boolean),
      includesEn: editingPackage.includesEn.map((s) => s.trim()).filter(Boolean),
      itinerary: editingPackage.itinerary.map((d) => ({
        ...d,
        day: d.day.trim() || 'Día',
        title: d.title.trim(),
        desc: d.desc.trim(),
        activities: d.activities.map((a) => a.trim()).filter(Boolean),
      })),
    };

    setIsSaving(true);
    try {
      if (isCreatingPackage) {
        await addPackage(cleanedPkg);
        showToast(`¡Paquete "${cleanedPkg.title}" e itinerario creados y guardados en la nube!`);
      } else {
        await updatePackage(cleanedPkg);
        showToast(`¡Paquete "${cleanedPkg.title}" e itinerario actualizados en la nube!`);
      }
      setIsCreatingPackage(false);
      setEditingPackage(null);
    } finally {
      setIsSaving(false);
    }
  };

  // Guardar tour directamente en la base de datos
  const handleSaveTour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTour) return;

    const cleanedTour: DailyQuadTour = {
      ...editingTour,
      includes: editingTour.includes.map((s) => s.trim()).filter(Boolean),
      includesEn: editingTour.includesEn.map((s) => s.trim()).filter(Boolean),
    };

    setIsSaving(true);
    try {
      if (isCreatingTour) {
        await addTour(cleanedTour);
        showToast(`¡Circuito "${cleanedTour.title}" creado y guardado en la nube!`);
      } else {
        await updateTour(cleanedTour);
        showToast(`¡Circuito "${cleanedTour.title}" actualizado en la nube!`);
      }
      setIsCreatingTour(false);
      setEditingTour(null);
    } finally {
      setIsSaving(false);
    }
  };

  // Guardar todo el contenido web
  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSiteContent(contentDraft);
      showToast('¡Contenido web, portada, reseñas y preguntas frecuentes guardados en la nube!');
    } finally {
      setIsSaving(false);
    }
  };

  // Cambiar contraseña y persistir en Cloudflare D1
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);

    if (newPassword.length < 4) {
      setPwdMsg({ type: 'error', text: 'La nueva contraseña debe tener al menos 4 caracteres.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdMsg({ type: 'error', text: 'Las contraseñas no coinciden. Por favor verifícalas.' });
      return;
    }

    setPwdLoading(true);
    try {
      const res = await updateAdminPassword(newPassword);
      if (res.success) {
        setPwdMsg({ type: 'success', text: res.message });
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPwdMsg({ type: 'error', text: res.message });
      }
    } catch {
      setPwdMsg({ type: 'error', text: 'Error de red al actualizar la contraseña.' });
    } finally {
      setPwdLoading(false);
    }
  };

  // Plantilla para nuevo paquete en blanco
  const handleStartCreatePackage = () => {
    const newId = `paquete-${Date.now().toString(36)}`;
    setEditingPackage({
      id: newId,
      title: 'Nuevo Paquete Amazónico',
      titleEn: 'New Amazonian Package',
      badge: 'TODO INCLUIDO',
      badgeEn: 'ALL INCLUSIVE',
      duration: '3 Días / 2 Noches',
      durationEn: '3 Days / 2 Nights',
      difficulty: 'Fácil / Familiar',
      difficultyEn: 'Easy / Family',
      departure: 'Salidas diarias',
      departureEn: 'Daily departures',
      discountBadge: '',
      discountBadgeEn: '',
      categoryBadge: '',
      categoryBadgeEn: '',
      desc: 'Descripción detallada de la aventura por la selva amazónica...',
      descEn: 'Detailed description of the jungle adventure...',
      priceFrom: 160,
      image: DEFAULT_FALLBACK_IMAGE,
      includes: ['Hospedaje en eco-lodge', 'Alimentación completa', 'Guía certificado', 'Equipamiento'],
      includesEn: ['Eco-lodge accommodation', 'Full meals', 'Certified guide', 'Safety gear'],
      itinerary: [
        {
          day: 'Día 1',
          title: 'Recepción & Selva',
          desc: 'Bienvenida en Tena y primer recorrido por la naturaleza.',
          activities: ['Check-in', 'Almuerzo típico', 'Caminata guiada'],
        },
      ],
    });
    setIsCreatingPackage(true);
  };

  // Plantilla para nuevo tour en cuadrón
  const handleStartCreateTour = () => {
    const newId = `tour-${Date.now().toString(36)}`;
    setEditingTour({
      id: newId,
      circuitNum: `CIRCUITO 0${tours.length + 1} • NUEVA RUTA`,
      category: 'popular',
      categoryLabel: 'Aventura en Cuadrón',
      categoryLabelEn: 'ATV Quad Adventure',
      badge: 'TOUR DISPONIBLE',
      badgeEn: 'TOUR AVAILABLE',
      title: 'Nuevo Circuito en Cuadrón',
      titleEn: 'New Quad Circuit Tour',
      duration: '3 Horas',
      durationEn: '3 Hours',
      difficulty: 'Principiante',
      difficultyEn: 'Beginner',
      desc: 'Travesía en cuadrón entre ríos, senderos de selva y pozas cristalinas...',
      descEn: 'ATV route through rivers, jungle paths and pristine pools...',
      singlePrice: 50,
      doublePrice: 75,
      specs: {
        distance: '20 KM',
        waterCrossings: '2 Vados',
        terrain: 'Grava / Selva',
        power: '500 CC',
        mudLevel: 'Medio',
        traction: '4WD',
        elevation: '+200 M',
        schedule: '09:00 AM & 14:00 PM',
      },
      includes: ['Cuadrón automático', 'Casco y gafas', 'Guía nativo', 'Pista de práctica'],
      includesEn: ['Automatic quad bike', 'Helmet and goggles', 'Native guide', 'Practice track'],
      image: DEFAULT_FALLBACK_IMAGE,
    });
    setIsCreatingTour(true);
  };

  // Helpers para mover días del itinerario
  const moveItineraryDay = (index: number, direction: -1 | 1) => {
    if (!editingPackage) return;
    const target = index + direction;
    if (target < 0 || target >= editingPackage.itinerary.length) return;
    const next = [...editingPackage.itinerary];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setEditingPackage({ ...editingPackage, itinerary: next });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-carbon-950 border border-jungle-700/80 rounded-3xl shadow-2xl flex flex-col text-ivory-200 overflow-hidden">
        
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-jungle-800 flex items-center justify-between shrink-0 bg-carbon-900/90">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-flame-500/15 border border-flame-500/30 flex items-center justify-center text-flame-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-flame-400 uppercase tracking-widest font-display">
                  Tena Travel Expeditions
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 ${
                  dbStatus === 'connected'
                    ? 'bg-emerald-950/80 border border-emerald-700/80 text-emerald-400'
                    : 'bg-cyan-950/80 border border-cyan-700/80 text-cyan-300'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${dbStatus === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'}`} />
                  <span>{dbStatus === 'connected' ? 'Cloudflare D1 Activo' : 'Guardado Directo Activo'}</span>
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-ivory-100 uppercase tracking-tight font-display">
                Administración Total del Sitio
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                logoutAdmin();
                onClose();
              }}
              className="px-3 py-1.5 rounded-xl border border-red-800/80 bg-red-950/40 hover:bg-red-900/60 text-red-300 text-xs font-bold font-display uppercase tracking-wider transition cursor-pointer"
            >
              Cerrar Sesión
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-ivory-400 hover:text-white hover:bg-carbon-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Save Success Notification */}
        {saveSuccessMsg && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs flex items-center space-x-2 animate-fadeIn shrink-0">
            <Check className="w-4 h-4 shrink-0 text-emerald-400" />
            <span className="font-semibold">{saveSuccessMsg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-jungle-800 bg-carbon-900/50 px-6 shrink-0 overflow-x-auto">
          <button
            onClick={() => {
              setActiveTab('multiday');
              setEditingPackage(null);
              setIsCreatingPackage(false);
            }}
            className={`py-3.5 px-4 font-display text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 flex items-center space-x-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'multiday'
                ? 'border-flame-500 text-flame-400'
                : 'border-transparent text-ivory-400 hover:text-ivory-200'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Paquetes e Itinerarios ({packages.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('atv');
              setEditingTour(null);
              setIsCreatingTour(false);
            }}
            className={`py-3.5 px-4 font-display text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 flex items-center space-x-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'atv'
                ? 'border-flame-500 text-flame-400'
                : 'border-transparent text-ivory-400 hover:text-ivory-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Circuitos en Cuadrones ({tours.length})</span>
          </button>

          <button
            onClick={() => {
              setContentDraft(cloneData(siteContent));
              setActiveTab('content');
            }}
            className={`py-3.5 px-4 font-display text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 flex items-center space-x-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'content'
                ? 'border-flame-500 text-flame-400'
                : 'border-transparent text-ivory-400 hover:text-ivory-200'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Contenido Web</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`py-3.5 px-4 font-display text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 flex items-center space-x-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'security'
                ? 'border-flame-500 text-flame-400'
                : 'border-transparent text-ivory-400 hover:text-ivory-200'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Seguridad & Acceso</span>
          </button>
        </div>

        {/* Modal Body / Tab Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          
          {/* ======================================================== */}
          {/* TAB 1: PAQUETES MULTIDÍA E ITINERARIOS */}
          {/* ======================================================== */}
          {activeTab === 'multiday' && (
            <div>
              {editingPackage ? (
                <form onSubmit={handleSavePackage} className="space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-jungle-800">
                    <div>
                      <span className="text-[10px] font-bold text-flame-400 uppercase tracking-widest font-display">
                        Editor Completo de Paquete & Itinerario
                      </span>
                      <h3 className="text-lg font-black text-ivory-100 uppercase font-display">
                        {isCreatingPackage ? 'Nuevo Paquete Multidía' : `Editando: ${editingPackage.title}`}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPackage(null);
                        setIsCreatingPackage(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-jungle-700 text-xs text-ivory-200 uppercase font-bold font-display cursor-pointer"
                    >
                      Volver a la lista
                    </button>
                  </div>

                  {/* SECCIÓN A: INFORMACIÓN GENERAL */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-carbon-900/70 border border-jungle-800 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-flame-400 font-display flex items-center space-x-2">
                      <Layers className="w-4 h-4" />
                      <span>1. Información Principal y Tarifas</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título (Español)</label>
                        <input
                          type="text"
                          value={editingPackage.title}
                          onChange={(e) => setEditingPackage({ ...editingPackage, title: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título (Inglés)</label>
                        <input
                          type="text"
                          value={editingPackage.titleEn}
                          onChange={(e) => setEditingPackage({ ...editingPackage, titleEn: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Precio Desde (USD)</label>
                        <input
                          type="number"
                          min="1"
                          value={editingPackage.priceFrom}
                          onChange={(e) => setEditingPackage({ ...editingPackage, priceFrom: Number(e.target.value) })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Duración (Español)</label>
                        <input
                          type="text"
                          value={editingPackage.duration}
                          onChange={(e) => setEditingPackage({ ...editingPackage, duration: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Duración (Inglés)</label>
                        <input
                          type="text"
                          value={editingPackage.durationEn}
                          onChange={(e) => setEditingPackage({ ...editingPackage, durationEn: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Insignia Superior (ES)</label>
                        <input
                          type="text"
                          value={editingPackage.badge}
                          onChange={(e) => setEditingPackage({ ...editingPackage, badge: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Insignia Superior (EN)</label>
                        <input
                          type="text"
                          value={editingPackage.badgeEn}
                          onChange={(e) => setEditingPackage({ ...editingPackage, badgeEn: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Dificultad / Público (ES)</label>
                        <input
                          type="text"
                          value={editingPackage.difficulty}
                          onChange={(e) => setEditingPackage({ ...editingPackage, difficulty: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Dificultad / Público (EN)</label>
                        <input
                          type="text"
                          value={editingPackage.difficultyEn}
                          onChange={(e) => setEditingPackage({ ...editingPackage, difficultyEn: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Salidas / Cupos (ES)</label>
                        <input
                          type="text"
                          value={editingPackage.departure}
                          onChange={(e) => setEditingPackage({ ...editingPackage, departure: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Salidas / Cupos (EN)</label>
                        <input
                          type="text"
                          value={editingPackage.departureEn}
                          onChange={(e) => setEditingPackage({ ...editingPackage, departureEn: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Etiqueta Descuento (ES)</label>
                        <input
                          type="text"
                          placeholder="ej. -15% para grupos (4+)"
                          value={editingPackage.discountBadge || ''}
                          onChange={(e) => setEditingPackage({ ...editingPackage, discountBadge: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Etiqueta Categoría (ES)</label>
                        <input
                          type="text"
                          placeholder="ej. Eco-Lodge Premium"
                          value={editingPackage.categoryBadge || ''}
                          onChange={(e) => setEditingPackage({ ...editingPackage, categoryBadge: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">URL de Imagen Principal</label>
                      <div className="flex flex-col sm:flex-row gap-3 items-start">
                        <input
                          type="url"
                          value={editingPackage.image}
                          onChange={(e) => setEditingPackage({ ...editingPackage, image: e.target.value })}
                          required
                          placeholder="https://..."
                          className="flex-1 w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100 font-mono"
                        />
                        <div className="h-20 w-32 rounded-xl overflow-hidden border border-jungle-700 bg-carbon-950 shrink-0">
                          <img
                            src={editingPackage.image || DEFAULT_FALLBACK_IMAGE}
                            alt="Preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Descripción Corta (Español)</label>
                        <textarea
                          rows={3}
                          value={editingPackage.desc}
                          onChange={(e) => setEditingPackage({ ...editingPackage, desc: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Descripción Corta (Inglés)</label>
                        <textarea
                          rows={3}
                          value={editingPackage.descEn}
                          onChange={(e) => setEditingPackage({ ...editingPackage, descEn: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN B: ITINERARIO DÍA POR DÍA */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-carbon-900/90 border-2 border-flame-500/40 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-jungle-800">
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-wider text-flame-400 font-display flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span>2. Itinerario Detallado Día por Día ({editingPackage.itinerary.length} Días)</span>
                        </h4>
                        <p className="text-xs text-ivory-400 mt-0.5">
                          Edita cada día, su descripción narrativa y las actividades clave que aparecen en "Ver Itinerario Completo".
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextNum = editingPackage.itinerary.length + 1;
                          setEditingPackage({
                            ...editingPackage,
                            itinerary: [
                              ...editingPackage.itinerary,
                              {
                                day: `Día ${nextNum}`,
                                title: `Nueva Jornada en la Selva (Día ${nextNum})`,
                                desc: 'Describe las actividades, recorridos y comidas de este día...',
                                activities: ['Actividad principal', 'Almuerzo amazónico'],
                              },
                            ],
                          });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase font-display flex items-center space-x-1.5 shadow cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Agregar Día</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {editingPackage.itinerary.map((dayItem, dIdx) => (
                        <div
                          key={dIdx}
                          className="p-4 rounded-2xl bg-carbon-950 border border-jungle-700/80 space-y-3"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={dayItem.day}
                              onChange={(e) => {
                                const next = [...editingPackage.itinerary];
                                next[dIdx] = { ...next[dIdx], day: e.target.value };
                                setEditingPackage({ ...editingPackage, itinerary: next });
                              }}
                              placeholder="Día 1"
                              className="w-24 bg-carbon-900 border border-emerald-700/70 focus:border-flame-500 rounded-lg px-3 py-1.5 text-xs font-black text-emerald-400 uppercase font-display"
                            />
                            <input
                              type="text"
                              value={dayItem.title}
                              onChange={(e) => {
                                const next = [...editingPackage.itinerary];
                                next[dIdx] = { ...next[dIdx], title: e.target.value };
                                setEditingPackage({ ...editingPackage, itinerary: next });
                              }}
                              placeholder="Título de la jornada..."
                              className="flex-1 min-w-[200px] bg-carbon-900 border border-jungle-700 focus:border-flame-500 rounded-lg px-3 py-1.5 text-sm font-bold text-ivory-100"
                            />
                            <div className="flex items-center space-x-1">
                              <button
                                type="button"
                                disabled={dIdx === 0}
                                onClick={() => moveItineraryDay(dIdx, -1)}
                                className="p-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 disabled:opacity-30 text-ivory-300 cursor-pointer"
                                title="Mover arriba"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={dIdx === editingPackage.itinerary.length - 1}
                                onClick={() => moveItineraryDay(dIdx, 1)}
                                className="p-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 disabled:opacity-30 text-ivory-300 cursor-pointer"
                                title="Mover abajo"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              {editingPackage.itinerary.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = editingPackage.itinerary.filter((_, i) => i !== dIdx);
                                    setEditingPackage({ ...editingPackage, itinerary: next });
                                  }}
                                  className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/70 text-red-300 border border-red-800/70 cursor-pointer"
                                  title="Eliminar este día"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-ivory-400 uppercase mb-1">
                              Descripción de la jornada
                            </label>
                            <textarea
                              rows={3}
                              value={dayItem.desc}
                              onChange={(e) => {
                                const next = [...editingPackage.itinerary];
                                next[dIdx] = { ...next[dIdx], desc: e.target.value };
                                setEditingPackage({ ...editingPackage, itinerary: next });
                              }}
                              placeholder="Describe paso a paso lo que sucede este día..."
                              className="w-full bg-carbon-900 border border-jungle-700 focus:border-flame-500 rounded-xl p-3 text-xs sm:text-sm text-ivory-200"
                            />
                          </div>

                          {/* Actividades del día */}
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-ivory-400 uppercase">
                                Actividades Clave ({dayItem.activities.length})
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...editingPackage.itinerary];
                                  next[dIdx] = {
                                    ...next[dIdx],
                                    activities: [...next[dIdx].activities, 'Nueva actividad'],
                                  };
                                  setEditingPackage({ ...editingPackage, itinerary: next });
                                }}
                                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center space-x-1 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Agregar actividad</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {dayItem.activities.map((act, aIdx) => (
                                <div key={aIdx} className="flex items-center space-x-1.5">
                                  <input
                                    type="text"
                                    value={act}
                                    onChange={(e) => {
                                      const next = [...editingPackage.itinerary];
                                      const acts = [...next[dIdx].activities];
                                      acts[aIdx] = e.target.value;
                                      next[dIdx] = { ...next[dIdx], activities: acts };
                                      setEditingPackage({ ...editingPackage, itinerary: next });
                                    }}
                                    className="flex-1 bg-carbon-900 border border-jungle-700 focus:border-flame-500 rounded-lg px-2.5 py-1.5 text-xs text-ivory-200"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = [...editingPackage.itinerary];
                                      const acts = next[dIdx].activities.filter((_, i) => i !== aIdx);
                                      next[dIdx] = { ...next[dIdx], activities: acts };
                                      setEditingPackage({ ...editingPackage, itinerary: next });
                                    }}
                                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60 cursor-pointer"
                                    title="Quitar actividad"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* SECCIÓN C: QUÉ INCLUYE (ES & EN) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-carbon-900/70 border border-jungle-800 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-flame-400 font-display flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>3. ¿Qué Incluye el Paquete? (Español & Inglés)</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Includes ES */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-ivory-300 uppercase">Inclusiones (Español)</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingPackage({
                                ...editingPackage,
                                includes: [...editingPackage.includes, 'Nuevo servicio incluido'],
                              })
                            }
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center space-x-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar</span>
                          </button>
                        </div>
                        {editingPackage.includes.map((inc, iIdx) => (
                          <div key={iIdx} className="flex items-center space-x-1.5">
                            <input
                              type="text"
                              value={inc}
                              onChange={(e) => {
                                const next = [...editingPackage.includes];
                                next[iIdx] = e.target.value;
                                setEditingPackage({ ...editingPackage, includes: next });
                              }}
                              className="flex-1 bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-lg px-3 py-1.5 text-xs text-ivory-200"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingPackage({
                                  ...editingPackage,
                                  includes: editingPackage.includes.filter((_, i) => i !== iIdx),
                                })
                              }
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Includes EN */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-ivory-300 uppercase">Inclusiones (Inglés)</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingPackage({
                                ...editingPackage,
                                includesEn: [...editingPackage.includesEn, 'New included service'],
                              })
                            }
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center space-x-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar</span>
                          </button>
                        </div>
                        {editingPackage.includesEn.map((inc, iIdx) => (
                          <div key={iIdx} className="flex items-center space-x-1.5">
                            <input
                              type="text"
                              value={inc}
                              onChange={(e) => {
                                const next = [...editingPackage.includesEn];
                                next[iIdx] = e.target.value;
                                setEditingPackage({ ...editingPackage, includesEn: next });
                              }}
                              className="flex-1 bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-lg px-3 py-1.5 text-xs text-ivory-200"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingPackage({
                                  ...editingPackage,
                                  includesEn: editingPackage.includesEn.filter((_, i) => i !== iIdx),
                                })
                              }
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* BOTONES DE GUARDADO */}
                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-jungle-800 sticky bottom-0 bg-carbon-950 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPackage(null);
                        setIsCreatingPackage(false);
                      }}
                      className="px-5 py-2.5 rounded-xl border border-jungle-700 bg-carbon-800 text-ivory-300 font-bold text-xs uppercase cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 rounded-xl bg-flame-600 hover:bg-flame-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider font-display flex items-center space-x-2 shadow-lg shadow-flame-600/30 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? 'Guardando...' : 'Guardar Paquete e Itinerario'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* Listado de Paquetes con Botón Nuevo */
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-ivory-100 uppercase font-display">
                        Catálogo de Paquetes Multidía e Itinerarios
                      </h3>
                      <p className="text-xs text-ivory-400">
                        Haz clic en "Editar" en cualquier paquete para modificar tarifas, fotos, inclusiones y su itinerario día por día.
                      </p>
                    </div>
                    <button
                      onClick={handleStartCreatePackage}
                      className="px-4 py-2 rounded-xl bg-flame-600 hover:bg-flame-500 text-white font-bold text-xs uppercase tracking-wider font-display flex items-center space-x-1.5 shadow-lg shadow-flame-600/30 cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nuevo Paquete</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {packages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 hover:border-flame-500/50 transition flex flex-col justify-between"
                      >
                        <div className="flex space-x-3">
                          <img
                            src={pkg.image || DEFAULT_FALLBACK_IMAGE}
                            alt={pkg.title}
                            className="w-20 h-20 rounded-xl object-cover border border-jungle-700 shrink-0"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                            }}
                          />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-flame-400 uppercase tracking-widest font-display block">
                              {pkg.duration} · {pkg.itinerary?.length || 0} días
                            </span>
                            <h4 className="text-sm font-black text-ivory-100 truncate font-display">
                              {pkg.title}
                            </h4>
                            <span className="text-xs font-bold text-emerald-400 block mt-1">
                              ${pkg.priceFrom} <span className="text-[10px] text-ivory-400">USD</span>
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-jungle-800 flex items-center justify-end space-x-2">
                          <button
                            onClick={() => {
                              setEditingPackage(cloneData(pkg));
                              setIsCreatingPackage(false);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-ivory-200 text-xs font-bold font-display uppercase tracking-wider border border-jungle-700 flex items-center space-x-1 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-flame-400" />
                            <span>Editar / Itinerario</span>
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`¿Eliminar paquete "${pkg.title}" del catálogo?`)) {
                                deletePackage(pkg.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-800/80 cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: CIRCUITOS EN CUADRONES */}
          {/* ======================================================== */}
          {activeTab === 'atv' && (
            <div>
              {editingTour ? (
                <form onSubmit={handleSaveTour} className="space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-jungle-800">
                    <div>
                      <span className="text-[10px] font-bold text-flame-400 uppercase tracking-widest font-display">
                        Editor Completo de Tour en Cuadrón
                      </span>
                      <h3 className="text-lg font-black text-ivory-100 uppercase font-display">
                        {isCreatingTour ? 'Nuevo Circuito en Cuadrón' : `Editando: ${editingTour.title}`}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTour(null);
                        setIsCreatingTour(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-jungle-700 text-xs text-ivory-200 uppercase font-bold font-display cursor-pointer"
                    >
                      Volver a la lista
                    </button>
                  </div>

                  {/* SECCIÓN 1: INFORMACIÓN PRINCIPAL */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-carbon-900/70 border border-jungle-800 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-flame-400 font-display flex items-center space-x-2">
                      <Layers className="w-4 h-4" />
                      <span>1. Información Principal y Tarifas</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título (Español)</label>
                        <input
                          type="text"
                          value={editingTour.title}
                          onChange={(e) => setEditingTour({ ...editingTour, title: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título (Inglés)</label>
                        <input
                          type="text"
                          value={editingTour.titleEn}
                          onChange={(e) => setEditingTour({ ...editingTour, titleEn: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Número de Circuito</label>
                        <input
                          type="text"
                          value={editingTour.circuitNum}
                          onChange={(e) => setEditingTour({ ...editingTour, circuitNum: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Precio Individual ($)</label>
                        <input
                          type="number"
                          min="1"
                          value={editingTour.singlePrice}
                          onChange={(e) => setEditingTour({ ...editingTour, singlePrice: Number(e.target.value) })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Precio Doble ($)</label>
                        <input
                          type="number"
                          min="1"
                          value={editingTour.doublePrice}
                          onChange={(e) => setEditingTour({ ...editingTour, doublePrice: Number(e.target.value) })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Duración (ES)</label>
                        <input
                          type="text"
                          value={editingTour.duration}
                          onChange={(e) => setEditingTour({ ...editingTour, duration: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Duración (EN)</label>
                        <input
                          type="text"
                          value={editingTour.durationEn}
                          onChange={(e) => setEditingTour({ ...editingTour, durationEn: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Categoría</label>
                        <select
                          value={editingTour.category}
                          onChange={(e) =>
                            setEditingTour({
                              ...editingTour,
                              category: e.target.value as 'popular' | 'extrema' | 'scenic',
                            })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        >
                          <option value="popular">Cascadas & Baño Natural</option>
                          <option value="extrema">Barro Extremo</option>
                          <option value="scenic">Miradores & Ocaso</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Insignia / Badge (ES)</label>
                        <input
                          type="text"
                          value={editingTour.badge}
                          onChange={(e) => setEditingTour({ ...editingTour, badge: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Insignia / Badge (EN)</label>
                        <input
                          type="text"
                          value={editingTour.badgeEn}
                          onChange={(e) => setEditingTour({ ...editingTour, badgeEn: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Dificultad (ES)</label>
                        <input
                          type="text"
                          value={editingTour.difficulty}
                          onChange={(e) => setEditingTour({ ...editingTour, difficulty: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Dificultad (EN)</label>
                        <input
                          type="text"
                          value={editingTour.difficultyEn}
                          onChange={(e) => setEditingTour({ ...editingTour, difficultyEn: e.target.value })}
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">URL de Imagen</label>
                      <div className="flex flex-col sm:flex-row gap-3 items-start">
                        <input
                          type="url"
                          value={editingTour.image}
                          onChange={(e) => setEditingTour({ ...editingTour, image: e.target.value })}
                          required
                          placeholder="https://..."
                          className="flex-1 w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100 font-mono"
                        />
                        <div className="h-20 w-32 rounded-xl overflow-hidden border border-jungle-700 bg-carbon-950 shrink-0">
                          <img
                            src={editingTour.image || DEFAULT_FALLBACK_IMAGE}
                            alt="Preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Descripción (Español)</label>
                        <textarea
                          rows={3}
                          value={editingTour.desc}
                          onChange={(e) => setEditingTour({ ...editingTour, desc: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Descripción (Inglés)</label>
                        <textarea
                          rows={3}
                          value={editingTour.descEn}
                          onChange={(e) => setEditingTour({ ...editingTour, descEn: e.target.value })}
                          required
                          className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN 2: ESPECIFICACIONES TÉCNICAS */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-carbon-900/70 border border-jungle-800 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-flame-400 font-display flex items-center space-x-2">
                      <Zap className="w-4 h-4" />
                      <span>2. Especificaciones Técnicas de la Ruta</span>
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Distancia</label>
                        <input
                          type="text"
                          value={editingTour.specs.distance}
                          onChange={(e) =>
                            setEditingTour({ ...editingTour, specs: { ...editingTour.specs, distance: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Vados / Ríos</label>
                        <input
                          type="text"
                          value={editingTour.specs.waterCrossings}
                          onChange={(e) =>
                            setEditingTour({
                              ...editingTour,
                              specs: { ...editingTour.specs, waterCrossings: e.target.value },
                            })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Terreno</label>
                        <input
                          type="text"
                          value={editingTour.specs.terrain}
                          onChange={(e) =>
                            setEditingTour({ ...editingTour, specs: { ...editingTour.specs, terrain: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Horarios</label>
                        <input
                          type="text"
                          value={editingTour.specs.schedule || ''}
                          onChange={(e) =>
                            setEditingTour({ ...editingTour, specs: { ...editingTour.specs, schedule: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Potencia (opc.)</label>
                        <input
                          type="text"
                          placeholder="ej. 570 CC"
                          value={editingTour.specs.power || ''}
                          onChange={(e) =>
                            setEditingTour({ ...editingTour, specs: { ...editingTour.specs, power: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Nivel Lodo (opc.)</label>
                        <input
                          type="text"
                          placeholder="ej. EXTREMO"
                          value={editingTour.specs.mudLevel || ''}
                          onChange={(e) =>
                            setEditingTour({ ...editingTour, specs: { ...editingTour.specs, mudLevel: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Tracción (opc.)</label>
                        <input
                          type="text"
                          placeholder="ej. 4WD LOCK"
                          value={editingTour.specs.traction || ''}
                          onChange={(e) =>
                            setEditingTour({ ...editingTour, specs: { ...editingTour.specs, traction: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ivory-400 uppercase mb-1">Elevación (opc.)</label>
                        <input
                          type="text"
                          placeholder="ej. +680 M"
                          value={editingTour.specs.elevation || ''}
                          onChange={(e) =>
                            setEditingTour({
                              ...editingTour,
                              specs: { ...editingTour.specs, elevation: e.target.value },
                            })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-ivory-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN 3: QUÉ INCLUYE (ES & EN) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-carbon-900/70 border border-jungle-800 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-flame-400 font-display flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>3. ¿Qué Incluye el Tour? (Español & Inglés)</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-ivory-300 uppercase">Inclusiones (Español)</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingTour({
                                ...editingTour,
                                includes: [...editingTour.includes, 'Nuevo servicio incluido'],
                              })
                            }
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center space-x-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar</span>
                          </button>
                        </div>
                        {editingTour.includes.map((inc, iIdx) => (
                          <div key={iIdx} className="flex items-center space-x-1.5">
                            <input
                              type="text"
                              value={inc}
                              onChange={(e) => {
                                const next = [...editingTour.includes];
                                next[iIdx] = e.target.value;
                                setEditingTour({ ...editingTour, includes: next });
                              }}
                              className="flex-1 bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-lg px-3 py-1.5 text-xs text-ivory-200"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingTour({
                                  ...editingTour,
                                  includes: editingTour.includes.filter((_, i) => i !== iIdx),
                                })
                              }
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-ivory-300 uppercase">Inclusiones (Inglés)</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingTour({
                                ...editingTour,
                                includesEn: [...editingTour.includesEn, 'New included service'],
                              })
                            }
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center space-x-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar</span>
                          </button>
                        </div>
                        {editingTour.includesEn.map((inc, iIdx) => (
                          <div key={iIdx} className="flex items-center space-x-1.5">
                            <input
                              type="text"
                              value={inc}
                              onChange={(e) => {
                                const next = [...editingTour.includesEn];
                                next[iIdx] = e.target.value;
                                setEditingTour({ ...editingTour, includesEn: next });
                              }}
                              className="flex-1 bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-lg px-3 py-1.5 text-xs text-ivory-200"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingTour({
                                  ...editingTour,
                                  includesEn: editingTour.includesEn.filter((_, i) => i !== iIdx),
                                })
                              }
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-jungle-800 sticky bottom-0 bg-carbon-950 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTour(null);
                        setIsCreatingTour(false);
                      }}
                      className="px-5 py-2.5 rounded-xl border border-jungle-700 bg-carbon-800 text-ivory-300 font-bold text-xs uppercase cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 rounded-xl bg-flame-600 hover:bg-flame-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider font-display flex items-center space-x-2 shadow-lg shadow-flame-600/30 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? 'Guardando...' : 'Guardar Tour en la Nube'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* Listado de Tours en Cuadrones con Botón Nuevo */
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-ivory-100 uppercase font-display">
                        Catálogo de Tours Diarios en Cuadrones
                      </h3>
                      <p className="text-xs text-ivory-400">
                        Edita tarifas, especificaciones técnicas, inclusiones o crea nuevos circuitos en red.
                      </p>
                    </div>
                    <button
                      onClick={handleStartCreateTour}
                      className="px-4 py-2 rounded-xl bg-flame-600 hover:bg-flame-500 text-white font-bold text-xs uppercase tracking-wider font-display flex items-center space-x-1.5 shadow-lg shadow-flame-600/30 cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nuevo Tour</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {tours.map((tour) => (
                      <div
                        key={tour.id}
                        className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 hover:border-flame-500/50 transition flex flex-col justify-between"
                      >
                        <div className="flex space-x-3">
                          <img
                            src={tour.image || DEFAULT_FALLBACK_IMAGE}
                            alt={tour.title}
                            className="w-20 h-20 rounded-xl object-cover border border-jungle-700 shrink-0"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                            }}
                          />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-flame-400 uppercase tracking-widest font-display block">
                              {tour.circuitNum}
                            </span>
                            <h4 className="text-sm font-black text-ivory-100 truncate font-display">
                              {tour.title}
                            </h4>
                            <span className="text-xs font-bold text-emerald-400 block mt-1">
                              ${tour.singlePrice} / ${tour.doublePrice} <span className="text-[10px] text-ivory-400">USD</span>
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-jungle-800 flex items-center justify-end space-x-2">
                          <button
                            onClick={() => {
                              setEditingTour(cloneData(tour));
                              setIsCreatingTour(false);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-ivory-200 text-xs font-bold font-display uppercase tracking-wider border border-jungle-700 flex items-center space-x-1 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-flame-400" />
                            <span>Editar</span>
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`¿Eliminar circuito "${tour.title}" del catálogo?`)) {
                                deleteTour(tour.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-800/80 cursor-pointer"
                            title="Eliminar circuito"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: CONTENIDO WEB COMPLETO (HERO, CONTACTO, RESEÑAS, FAQ) */}
          {/* ======================================================== */}
          {activeTab === 'content' && (
            <form onSubmit={handleSaveSiteContent} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-jungle-800">
                <div>
                  <h3 className="text-base font-bold text-ivory-100 uppercase font-display">
                    Editor General del Sitio Web
                  </h3>
                  <p className="text-xs text-ivory-400">
                    Edita textos de portada, video, dirección, teléfono, reseñas y preguntas frecuentes.
                  </p>
                </div>

                {/* Sub-tabs */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'hero', label: 'Portada & Video' },
                    { id: 'contact', label: 'Contacto & Base' },
                    { id: 'reviews', label: `Reseñas (${contentDraft.reviews.length})` },
                    { id: 'faqs', label: `Preguntas (${contentDraft.faqs.length})` },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setContentSubTab(item.id as 'hero' | 'contact' | 'reviews' | 'faqs')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase font-display transition cursor-pointer ${
                        contentSubTab === item.id
                          ? 'bg-flame-600 text-white shadow'
                          : 'bg-carbon-900 border border-jungle-700 text-ivory-300 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUBTAB HERO */}
              {contentSubTab === 'hero' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 space-y-4">
                    <h4 className="text-xs font-black uppercase text-flame-400 font-display">
                      Textos de Portada - Vista Paquetes Multidía
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Píldora Superior (ES)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.pillMultiday}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, pillMultiday: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Píldora Superior (EN)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.pillMultidayEn}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, pillMultidayEn: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título Línea 1 (ES)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.titleMultiday1}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, titleMultiday1: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título Destacado Color (ES)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.titleMultiday2}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, titleMultiday2: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Subtítulo (ES)</label>
                        <textarea
                          rows={2}
                          value={contentDraft.hero.subtitleMultiday}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, subtitleMultiday: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 space-y-4">
                    <h4 className="text-xs font-black uppercase text-flame-400 font-display">
                      Textos de Portada - Vista Tours en Cuadrón
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Píldora Superior Cuadrón (ES)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.pillAtv}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, pillAtv: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título Línea 1 (ES)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.titleAtv1}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, titleAtv1: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Título Destacado Color (ES)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.titleAtv2}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, titleAtv2: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Subtítulo Cuadrón (ES)</label>
                        <textarea
                          rows={2}
                          value={contentDraft.hero.subtitleAtv}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, subtitleAtv: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 space-y-3">
                    <h4 className="text-xs font-black uppercase text-flame-400 font-display">
                      Video e Imagen de Fondo
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">URL del Video (.webm / .mp4)</label>
                        <input
                          type="text"
                          value={contentDraft.hero.videoUrl}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, videoUrl: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">URL Imagen Poster</label>
                        <input
                          type="url"
                          value={contentDraft.hero.posterUrl}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, hero: { ...contentDraft.hero, posterUrl: e.target.value } })
                          }
                          className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB CONTACTO & BASE CAMP */}
              {contentSubTab === 'contact' && (
                <div className="p-5 rounded-2xl bg-carbon-900 border border-jungle-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Dirección Oficial</label>
                    <input
                      type="text"
                      value={contentDraft.baseCamp.address}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, address: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-sm text-ivory-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Ciudad / País</label>
                    <input
                      type="text"
                      value={contentDraft.baseCamp.city}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, city: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-sm text-ivory-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Teléfono Visible</label>
                    <input
                      type="text"
                      value={contentDraft.baseCamp.phone}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, phone: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-sm text-ivory-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Número WhatsApp (solo dígitos, ej. 593961893686)</label>
                    <input
                      type="text"
                      value={contentDraft.baseCamp.whatsappDigits}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          baseCamp: { ...contentDraft.baseCamp, whatsappDigits: e.target.value.replace(/\D/g, '') },
                        })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-sm text-ivory-100 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Correo Electrónico</label>
                    <input
                      type="email"
                      value={contentDraft.baseCamp.email}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, email: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-sm text-ivory-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Horarios de Atención</label>
                    <input
                      type="text"
                      value={contentDraft.baseCamp.hours}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, hours: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-sm text-ivory-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">Enlace Google Maps</label>
                    <input
                      type="url"
                      value={contentDraft.baseCamp.mapUrl}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, mapUrl: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">URL Imagen Base Camp</label>
                    <input
                      type="url"
                      value={contentDraft.baseCamp.mapImage}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, mapImage: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100 font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">URL del Logo</label>
                    <input
                      type="url"
                      value={contentDraft.baseCamp.logoUrl}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, baseCamp: { ...contentDraft.baseCamp, logoUrl: e.target.value } })
                      }
                      className="w-full bg-carbon-950 border border-jungle-700 rounded-xl px-3 py-2 text-xs text-ivory-100 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* SUBTAB RESEÑAS */}
              {contentSubTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setContentDraft({
                          ...contentDraft,
                          reviews: [
                            ...contentDraft.reviews,
                            {
                              id: `rev-${Date.now().toString(36)}`,
                              author: 'Nuevo Viajero',
                              location: 'Quito, Ecuador',
                              tour: 'Amazonía Mágica',
                              tourEn: 'Magical Amazon',
                              rating: 5,
                              comment: 'Excelente experiencia en la selva amazónica.',
                              commentEn: 'Excellent Amazon rainforest experience.',
                              initials: 'NV',
                            },
                          ],
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase font-display flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Agregar Reseña</span>
                    </button>
                  </div>

                  {contentDraft.reviews.map((rev, rIdx) => (
                    <div key={rev.id} className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-flame-400 uppercase font-display">
                          Reseña #{rIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setContentDraft({
                              ...contentDraft,
                              reviews: contentDraft.reviews.filter((_, i) => i !== rIdx),
                            })
                          }
                          className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60 cursor-pointer"
                          title="Eliminar reseña"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={rev.author}
                          placeholder="Nombre del cliente"
                          onChange={(e) => {
                            const next = [...contentDraft.reviews];
                            next[rIdx] = { ...next[rIdx], author: e.target.value };
                            setContentDraft({ ...contentDraft, reviews: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-1.5 text-xs text-ivory-100"
                        />
                        <input
                          type="text"
                          value={rev.location}
                          placeholder="Ciudad / País"
                          onChange={(e) => {
                            const next = [...contentDraft.reviews];
                            next[rIdx] = { ...next[rIdx], location: e.target.value };
                            setContentDraft({ ...contentDraft, reviews: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-1.5 text-xs text-ivory-100"
                        />
                        <input
                          type="text"
                          value={rev.tour}
                          placeholder="Tour tomado"
                          onChange={(e) => {
                            const next = [...contentDraft.reviews];
                            next[rIdx] = { ...next[rIdx], tour: e.target.value, tourEn: e.target.value };
                            setContentDraft({ ...contentDraft, reviews: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-1.5 text-xs text-ivory-100"
                        />
                        <input
                          type="text"
                          maxLength={3}
                          value={rev.initials}
                          placeholder="Iniciales (ej. VA)"
                          onChange={(e) => {
                            const next = [...contentDraft.reviews];
                            next[rIdx] = { ...next[rIdx], initials: e.target.value.toUpperCase() };
                            setContentDraft({ ...contentDraft, reviews: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-1.5 text-xs text-ivory-100"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <textarea
                          rows={2}
                          value={rev.comment}
                          placeholder="Comentario (ES)"
                          onChange={(e) => {
                            const next = [...contentDraft.reviews];
                            next[rIdx] = { ...next[rIdx], comment: e.target.value };
                            setContentDraft({ ...contentDraft, reviews: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg p-2.5 text-xs text-ivory-200"
                        />
                        <textarea
                          rows={2}
                          value={rev.commentEn}
                          placeholder="Comentario (EN)"
                          onChange={(e) => {
                            const next = [...contentDraft.reviews];
                            next[rIdx] = { ...next[rIdx], commentEn: e.target.value };
                            setContentDraft({ ...contentDraft, reviews: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg p-2.5 text-xs text-ivory-200"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SUBTAB PREGUNTAS FRECUENTES */}
              {contentSubTab === 'faqs' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setContentDraft({
                          ...contentDraft,
                          faqs: [
                            ...contentDraft.faqs,
                            {
                              id: Date.now(),
                              question: '¿Nueva pregunta frecuente?',
                              questionEn: 'New frequently asked question?',
                              answer: 'Respuesta detallada para tus clientes...',
                              answerEn: 'Detailed answer for your travelers...',
                            },
                          ],
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase font-display flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Agregar Pregunta</span>
                    </button>
                  </div>

                  {contentDraft.faqs.map((faq, fIdx) => (
                    <div key={faq.id} className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-flame-400 uppercase font-display">
                          Pregunta #{fIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setContentDraft({
                              ...contentDraft,
                              faqs: contentDraft.faqs.filter((_, i) => i !== fIdx),
                            })
                          }
                          className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={faq.question}
                          placeholder="Pregunta (ES)"
                          onChange={(e) => {
                            const next = [...contentDraft.faqs];
                            next[fIdx] = { ...next[fIdx], question: e.target.value };
                            setContentDraft({ ...contentDraft, faqs: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-xs font-bold text-ivory-100"
                        />
                        <input
                          type="text"
                          value={faq.questionEn}
                          placeholder="Pregunta (EN)"
                          onChange={(e) => {
                            const next = [...contentDraft.faqs];
                            next[fIdx] = { ...next[fIdx], questionEn: e.target.value };
                            setContentDraft({ ...contentDraft, faqs: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg px-3 py-2 text-xs font-bold text-ivory-100"
                        />
                        <textarea
                          rows={3}
                          value={faq.answer}
                          placeholder="Respuesta (ES)"
                          onChange={(e) => {
                            const next = [...contentDraft.faqs];
                            next[fIdx] = { ...next[fIdx], answer: e.target.value };
                            setContentDraft({ ...contentDraft, faqs: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg p-2.5 text-xs text-ivory-200"
                        />
                        <textarea
                          rows={3}
                          value={faq.answerEn}
                          placeholder="Respuesta (EN)"
                          onChange={(e) => {
                            const next = [...contentDraft.faqs];
                            next[fIdx] = { ...next[fIdx], answerEn: e.target.value };
                            setContentDraft({ ...contentDraft, faqs: next });
                          }}
                          className="bg-carbon-950 border border-jungle-700 rounded-lg p-2.5 text-xs text-ivory-200"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-jungle-800 sticky bottom-0 bg-carbon-950 py-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-flame-600 hover:bg-flame-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider font-display flex items-center space-x-2 shadow-lg shadow-flame-600/30 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Guardando...' : 'Guardar Contenido Web en la Nube'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ======================================================== */}
          {/* TAB 4: SEGURIDAD & ACCESO A LA BASE DE DATOS */}
          {/* ======================================================== */}
          {activeTab === 'security' && (
            <div className="max-w-2xl mx-auto space-y-6 py-2">
              
              {/* Status Banner */}
              <div className="p-4 rounded-2xl bg-carbon-900 border border-jungle-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-bold text-emerald-400 uppercase font-display tracking-wider">
                        Sincronización Automática Activa
                      </span>
                    </div>
                    <p className="text-xs text-ivory-400 mt-0.5">
                      Tus cambios en paquetes, itinerarios, tarifas y textos se guardan automáticamente en la nube.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 1: Clave Editable de Administrador (Cloudflare D1) */}
              <div className="p-6 rounded-2xl bg-carbon-900 border border-jungle-800 space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-flame-500/15 border border-flame-500/30 flex items-center justify-center text-flame-400 shrink-0">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ivory-100 uppercase font-display">
                      Clave de Administrador en la Nube
                    </h3>
                    <p className="text-xs text-ivory-400 mt-0.5 leading-relaxed">
                      Esta contraseña se guarda directamente en la base de datos de Cloudflare. Al cambiarla, podrás ingresar a editar la página desde tu celular, tablet o cualquier computador.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">
                        Nueva Contraseña
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        placeholder="Mínimo 4 caracteres"
                        className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ivory-300 uppercase mb-1">
                        Confirmar Nueva Contraseña
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        placeholder="Repite la contraseña"
                        className="w-full bg-carbon-950 border border-jungle-700 focus:border-flame-500 rounded-xl px-4 py-2.5 text-sm text-ivory-100"
                      />
                    </div>
                  </div>

                  {pwdMsg && (
                    <div
                      className={`p-3.5 rounded-xl text-xs flex items-center space-x-2 animate-fadeIn ${
                        pwdMsg.type === 'error'
                          ? 'bg-red-950/70 border border-red-800 text-red-300'
                          : 'bg-emerald-950/70 border border-emerald-800 text-emerald-300'
                      }`}
                    >
                      {pwdMsg.type === 'error' ? (
                        <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
                      ) : (
                        <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                      )}
                      <span>{pwdMsg.text}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={pwdLoading}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-flame-600 hover:bg-flame-500 text-white font-bold text-xs uppercase tracking-wider font-display transition shadow-lg shadow-flame-600/30 cursor-pointer disabled:opacity-50"
                    >
                      {pwdLoading ? 'Guardando en Cloudflare...' : 'Guardar Nueva Clave en la Nube'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        resetAdminPassword();
                        setNewPassword('');
                        setConfirmPassword('');
                        setPwdMsg({ type: 'success', text: 'Contraseña restablecida localmente a "tena2025".' });
                      }}
                      className="text-xs text-ivory-400 hover:text-flame-300 underline cursor-pointer"
                    >
                      Restablecer a inicial (tena2025)
                    </button>
                  </div>
                </form>
              </div>

              {/* Card 2: Clave Maestra de Respaldo Permanente */}
              <div className="p-6 rounded-2xl bg-carbon-900 border border-amber-500/40 space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ivory-100 uppercase font-display flex items-center space-x-2">
                      <span>Clave Maestra de Respaldo Permanente</span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-mono">
                        INMUTABLE
                      </span>
                    </h3>
                    <p className="text-xs text-ivory-300 mt-1 leading-relaxed">
                      Esta clave especial está programada en el núcleo del sistema y <strong>nunca cambia ni se borra</strong>. Si alguna vez olvidas la contraseña principal o alguien la modifica, puedes usar esta clave en cualquier momento para ingresar como Super-Administrador desde cualquier dispositivo.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-carbon-950 border border-jungle-800 flex items-center justify-between">
                  <span className="text-xs text-ivory-400">Tu Clave de Respaldo Oficial:</span>
                  <code className="text-amber-400 font-bold bg-carbon-900 px-3 py-1 rounded-lg border border-jungle-700 font-mono text-sm tracking-wider">
                    TenaRespaldo2025
                  </code>
                </div>
              </div>

              {/* Restauración de fábrica */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('¿Deseas restaurar todos los paquetes, itinerarios y textos a los valores originales de fábrica?')) {
                      resetToDefaults();
                      showToast('¡Datos originales de fábrica restaurados!');
                    }
                  }}
                  className="text-xs text-ivory-400 hover:text-red-300 flex items-center space-x-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar catálogo y textos originales de fábrica</span>
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
