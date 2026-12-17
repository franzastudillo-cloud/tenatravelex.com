import React, { useState } from 'react';
import { MessageSquare, Globe, Menu, X, Sparkles, MapPin, Phone, Lock } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { DEFAULT_LOGO_IMAGE } from '../data/toursData';

interface NavbarProps {
  currentLang: 'es' | 'en';
  onToggleLang: () => void;
  activeView: 'multiday' | 'atv';
  onSelectView: (view: 'multiday' | 'atv') => void;
  onOpenBooking: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onToggleLang,
  activeView,
  onSelectView,
  onOpenBooking,
  onOpenAdmin,
}) => {
  const { siteContent } = useCatalog();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectViewAndScroll = (view: 'multiday' | 'atv') => {
    onSelectView(view);
    const targetId = view === 'multiday' ? 'paquetes' : 'tours-diarios';
    setTimeout(() => {
      scrollTo(targetId);
    }, 60);
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <aside className="bg-carbon-900 border-b border-jungle-800 text-[11px] py-1.5 px-4 text-ivory-400">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-1.5" />
              <span>
                {currentLang === 'es'
                  ? 'Operador Turístico Autorizado · Temporada 2025'
                  : 'Certified Tour Operator · 2025 Season'}
              </span>
            </span>
            <span className="hidden md:inline text-carbon-700">|</span>
            <span className="hidden md:inline text-ivory-400">
              {currentLang === 'es'
                ? 'Operador Oficial en Tena, Napo, Amazonía Ecuatoriana'
                : 'Official Operator in Tena, Napo, Ecuadorian Amazon'}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <a
              href={siteContent.baseCamp.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 font-bold flex items-center space-x-1 hover:text-amber-300 transition-colors group cursor-pointer"
              title="Ver 95+ reseñas en Google Maps"
            >
              <span>★★★★★</span>
              <span className="text-ivory-100 group-hover:text-amber-300 font-semibold text-[11px] underline decoration-amber-400/40 underline-offset-2">
                5.0 (95+ reviews)
              </span>
            </a>
            <a
              href={`https://wa.me/${siteContent.baseCamp.whatsappDigits}?text=Hola%20Tena%20Travel!%20Quiero%20consultar%20disponibilidad`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-flame-400 transition hidden sm:inline-flex items-center space-x-1 font-semibold text-ivory-300"
            >
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>{siteContent.baseCamp.phone}</span>
            </a>
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="hover:text-flame-400 transition hidden md:inline-flex items-center space-x-1 font-semibold text-ivory-400 hover:text-white cursor-pointer"
                title="Acceso Administrador de Catálogo & Cloudflare D1"
              >
                <Lock className="w-3 h-3 text-flame-400" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-carbon-950/95 backdrop-blur-md border-b border-jungle-800">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Brand Logo */}
          <a
            href="#inicio"
            className="flex items-center space-x-2 sm:space-x-3 group min-w-0 shrink"
          >
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-flame-500/80 shadow-lg shadow-flame-600/20 bg-carbon-900 shrink-0">
              <img
                alt="Tena Travel Logo"
                className="w-full h-full object-cover group-hover:scale-105 transition"
                src={siteContent.baseCamp.logoUrl || DEFAULT_LOGO_IMAGE}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_LOGO_IMAGE;
                }}
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-xl font-black tracking-wider text-ivory-100 uppercase font-display leading-none whitespace-nowrap">
                TENA TRAVEL
              </span>
              <span className="text-[9px] sm:text-[10px] tracking-widest font-semibold text-flame-500 uppercase mt-0.5 hidden xs:block truncate">
                EXPEDITIONS · ECUADOR
              </span>
            </div>
          </a>

          {/* Center: View Switcher (Both Screens easily accessible) */}
          <div className="hidden lg:flex items-center p-1 rounded-xl bg-carbon-900 border border-jungle-800 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectViewAndScroll('multiday')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider font-display transition-all cursor-pointer ${
                activeView === 'multiday'
                  ? 'bg-gradient-to-r from-flame-600 to-flame-500 text-white shadow-md'
                  : 'text-ivory-300 hover:text-white'
              }`}
            >
              🌿 {currentLang === 'es' ? 'Paquetes Multidía' : 'Multi-Day Packages'}
            </button>
            <button
              type="button"
              onClick={() => handleSelectViewAndScroll('atv')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider font-display transition-all cursor-pointer ${
                activeView === 'atv'
                  ? 'bg-gradient-to-r from-flame-600 to-flame-500 text-white shadow-md'
                  : 'text-ivory-300 hover:text-white'
              }`}
            >
              ⚡ {currentLang === 'es' ? 'Tours Cuatrimotos (1 Día)' : 'ATV Quad Tours (1 Day)'}
            </button>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center space-x-6 text-xs font-bold uppercase tracking-wider text-ivory-300 font-display shrink-0">
            <button
              type="button"
              onClick={() => scrollTo('como-funciona')}
              className="hover:text-flame-400 transition cursor-pointer"
            >
              {currentLang === 'es' ? '¿Cómo Funciona?' : 'How It Works'}
            </button>
            <button
              type="button"
              onClick={() => scrollTo('ventajas')}
              className="hover:text-flame-400 transition cursor-pointer"
            >
              {currentLang === 'es' ? 'Ventajas' : 'Advantages'}
            </button>
            <button
              type="button"
              onClick={() => scrollTo('testimonios')}
              className="hover:text-flame-400 transition cursor-pointer"
            >
              {currentLang === 'es' ? 'Opiniones' : 'Reviews'}
            </button>
            <button
              type="button"
              onClick={() => scrollTo('base-camp')}
              className="hover:text-flame-400 transition cursor-pointer"
            >
              {currentLang === 'es' ? 'Base & Mapa' : 'Base & Map'}
            </button>
            <button
              type="button"
              onClick={() => scrollTo('faq')}
              className="hover:text-flame-400 transition cursor-pointer"
            >
              {currentLang === 'es' ? 'Preguntas' : 'FAQ'}
            </button>
          </nav>

          {/* Right Action Cluster - Responsive & Non-overflowing */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
            {/* Language Switcher */}
            <button
              onClick={onToggleLang}
              className="px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-extrabold rounded-lg border border-jungle-700 bg-carbon-900 text-ivory-200 hover:border-flame-500 transition flex items-center space-x-1 shrink-0 cursor-pointer"
              title="Cambiar idioma / Change language"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className={currentLang === 'es' ? 'text-flame-400' : 'text-ivory-400'}>ES</span>
              <span className="text-carbon-700">|</span>
              <span className={currentLang === 'en' ? 'text-flame-400' : 'text-ivory-400'}>EN</span>
            </button>

            {/* Quick Instant Quoter / Reservation Button */}
            <button
              onClick={onOpenBooking}
              className="inline-flex items-center justify-center space-x-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-flame-600 to-flame-500 hover:from-flame-500 hover:to-flame-400 shadow-lg shadow-flame-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all font-display cursor-pointer shrink-0 whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span>
                {currentLang === 'es' ? (
                  <>
                    <span className="hidden sm:inline">Cotizar / </span>Reservar
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Quote / </span>Reserve
                  </>
                )}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 sm:p-2 rounded-lg bg-carbon-900 border border-jungle-800 text-ivory-200 lg:hidden hover:border-flame-500 transition shrink-0 cursor-pointer"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-carbon-900/98 border-b border-jungle-800 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 pb-3 border-b border-jungle-800">
              <button
                type="button"
                onClick={() => {
                  handleSelectViewAndScroll('multiday');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold uppercase font-display text-center cursor-pointer ${
                  activeView === 'multiday'
                    ? 'bg-flame-600 text-white'
                    : 'bg-carbon-800 text-ivory-300'
                }`}
              >
                🌿 {currentLang === 'es' ? 'Paquetes Multidía' : 'Multi-Day'}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSelectViewAndScroll('atv');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold uppercase font-display text-center cursor-pointer ${
                  activeView === 'atv'
                    ? 'bg-flame-600 text-white'
                    : 'bg-carbon-800 text-ivory-300'
                }`}
              >
                ⚡ {currentLang === 'es' ? 'Tours Cuadrones' : 'ATV Quads'}
              </button>
            </div>

            <nav className="flex flex-col space-y-2 text-xs font-bold uppercase text-ivory-300 font-display">
              <button
                type="button"
                onClick={() => {
                  scrollTo('como-funciona');
                  setMobileMenuOpen(false);
                }}
                className="p-2 rounded text-left hover:bg-carbon-800 hover:text-flame-400 cursor-pointer"
              >
                {currentLang === 'es' ? '¿Cómo Funciona?' : 'How It Works'}
              </button>
              <button
                type="button"
                onClick={() => {
                  scrollTo('ventajas');
                  setMobileMenuOpen(false);
                }}
                className="p-2 rounded text-left hover:bg-carbon-800 hover:text-flame-400 cursor-pointer"
              >
                {currentLang === 'es' ? 'Ventajas & Flota' : 'Advantages & Fleet'}
              </button>
              <button
                type="button"
                onClick={() => {
                  scrollTo('testimonios');
                  setMobileMenuOpen(false);
                }}
                className="p-2 rounded text-left hover:bg-carbon-800 hover:text-flame-400 cursor-pointer"
              >
                {currentLang === 'es' ? 'Opiniones de Exploradores' : 'Reviews'}
              </button>
              <button
                type="button"
                onClick={() => {
                  scrollTo('base-camp');
                  setMobileMenuOpen(false);
                }}
                className="p-2 rounded text-left hover:bg-carbon-800 hover:text-flame-400 cursor-pointer"
              >
                {currentLang === 'es' ? 'Base de Operaciones & Ubicación' : 'Base Camp & Location'}
              </button>
              <button
                type="button"
                onClick={() => {
                  scrollTo('faq');
                  setMobileMenuOpen(false);
                }}
                className="p-2 rounded text-left hover:bg-carbon-800 hover:text-flame-400 cursor-pointer"
              >
                {currentLang === 'es' ? 'Preguntas Frecuentes' : 'FAQ'}
              </button>
            </nav>

            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-flame-600 to-flame-500 text-white font-black text-xs uppercase tracking-wider font-display flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {currentLang === 'es' ? 'Cotizador en Vivo WhatsApp' : 'Live WhatsApp Quoter'}
                </span>
              </button>
            </div>

            {onOpenAdmin && (
              <div className="pt-1">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full py-2.5 rounded-xl border border-jungle-700 bg-carbon-800 text-ivory-300 hover:text-white font-bold text-xs uppercase tracking-wider font-display flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-flame-400" />
                  <span>{currentLang === 'es' ? 'Acceso Administrador' : 'Admin Login'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
};
