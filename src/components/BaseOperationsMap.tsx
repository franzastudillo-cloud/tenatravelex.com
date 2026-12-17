import React from 'react';
import { useCatalog } from '../context/CatalogContext';
import { MapPin, Clock, Phone, Navigation, Car, ExternalLink } from 'lucide-react';

interface BaseOperationsMapProps {
  currentLang: 'es' | 'en';
}

export const BaseOperationsMap: React.FC<BaseOperationsMapProps> = ({ currentLang }) => {
  const { siteContent } = useCatalog();
  const baseCamp = siteContent.baseCamp;
  return (
    <section className="py-24 bg-carbon-900 border-t border-jungle-800 scroll-mt-24" id="base-camp">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: HQ Info & Operations */}
          <div className="lg:col-span-5 bg-carbon-950 p-8 sm:p-10 rounded-3xl border border-jungle-800 flex flex-col justify-between shadow-2xl space-y-8">
            <div>
              <div className="inline-flex items-center space-x-2 text-flame-400 font-bold text-xs uppercase tracking-wider mb-2 font-display">
                <MapPin className="w-4 h-4" />
                <span>
                  {currentLang === 'es' ? 'BASE DE OPERACIONES EN TENA' : 'OPERATIONS HQ IN TENA'}
                </span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-black uppercase text-ivory-100 font-display leading-tight">
                {currentLang === 'es' ? 'Prepara tu llegada a la selva' : 'Prepare Your Jungle Arrival'}
              </h3>
              <p className="text-sm text-ivory-400 mt-3 leading-relaxed">
                {currentLang === 'es'
                  ? 'Instalaciones privadas con estacionamiento seguro para vehículos particulares, vestidores, duchas con agua caliente, cafetería de especialidad y lockers con llave.'
                  : 'Private facility with free secure parking for personal vehicles, changing rooms, hot showers, specialty coffee bar, and lockable gear storage.'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-carbon-900 border border-jungle-800/80">
                <MapPin className="w-5 h-5 text-flame-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold uppercase text-ivory-100 font-display block">
                    {currentLang === 'es' ? 'Dirección Principal' : 'Main Headquarters'}
                  </span>
                  <span className="text-xs text-ivory-400">
                    {baseCamp.address}, {baseCamp.city}
                  </span>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-carbon-900 border border-jungle-800/80">
                <Clock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold uppercase text-ivory-100 font-display block">
                    {currentLang === 'es' ? 'Horarios de Briefing' : 'Briefing Schedules'}
                  </span>
                  <span className="text-xs text-ivory-400">
                    {baseCamp.hours}
                  </span>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-carbon-900 border border-jungle-800/80">
                <Phone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold uppercase text-ivory-100 font-display block">
                    {currentLang === 'es' ? 'Atención Rápida WhatsApp' : 'Quick WhatsApp Support'}
                  </span>
                  <span className="text-xs text-ivory-400 font-semibold text-emerald-300">
                    {baseCamp.phone} (24/7 Español & English)
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={`https://wa.me/${baseCamp.whatsappDigits}?text=${encodeURIComponent(
                  currentLang === 'es'
                    ? 'Hola Tena Travel! Deseo coordinar mi llegada a la base de operaciones en Tena.'
                    : 'Hello Tena Travel! I would like to coordinate arrival at your base camp in Tena.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-flame-600 to-flame-500 hover:from-flame-500 hover:to-flame-400 text-white font-bold text-xs uppercase tracking-wider py-4 px-6 rounded-xl shadow-lg shadow-flame-600/30 transition font-display"
              >
                <Navigation className="w-4 h-4" />
                <span>
                  {currentLang === 'es' ? 'Abrir Ubicación & Chat Directo' : 'Open Location & Direct Chat'}
                </span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Google Maps & Reviews Plate */}
          <div className="lg:col-span-7 bg-carbon-950 rounded-3xl overflow-hidden border border-jungle-800 shadow-2xl relative min-h-[440px] flex flex-col justify-between">
            {/* Live Google Maps Embed */}
            <iframe
              title="Ubicación Google Maps - Tena Travel Expeditions"
              src="https://maps.google.com/maps?q=Travel+Expeditions+Natural+Adventures+Tena&t=&z=17&ie=UTF8&iwloc=B&output=embed"
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />

            {/* Top Floating Google Reviews Badge */}
            <div className="relative z-10 m-4 sm:m-5 flex justify-end pointer-events-none">
              <a
                href={baseCamp.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto inline-flex items-center space-x-2.5 px-4 py-2 rounded-2xl bg-carbon-950/95 hover:bg-carbon-900 border border-amber-400/70 shadow-2xl backdrop-blur-md transition group"
                title="Ver reseñas reales en Google Maps"
              >
                <span className="text-amber-400 text-sm tracking-widest">★★★★★</span>
                <div className="text-left">
                  <span className="text-xs font-black text-ivory-100 group-hover:text-amber-300 font-display block leading-none">
                    5.0 · 95+ {currentLang === 'es' ? 'Reseñas Google' : 'Google Reviews'}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold">
                    {currentLang === 'es' ? 'Clic para leer opiniones ↗' : 'Click to read reviews ↗'}
                  </span>
                </div>
              </a>
            </div>

            {/* Bottom Overlay Pin HUD */}
            <div className="relative z-10 m-4 sm:m-5 p-4 sm:p-5 rounded-2xl bg-carbon-900/95 border border-jungle-800/90 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-flame-500/15 border border-flame-500/40 flex items-center justify-center text-flame-400 shrink-0">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-ivory-100 uppercase font-display block">
                    {currentLang === 'es' ? 'Travel Expeditions · Punto Oficial' : 'Travel Expeditions · Official Hub'}
                  </span>
                  <p className="text-xs text-ivory-300">
                    {baseCamp.address} · Tena, Napo
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="px-3 py-1.5 rounded-lg bg-emerald-950/90 border border-emerald-700/70 text-emerald-400 text-[11px] font-bold uppercase font-display flex items-center space-x-1">
                  <Car className="w-3.5 h-3.5 mr-1" />
                  <span>{currentLang === 'es' ? 'Parking Gratis' : 'Free Parking'}</span>
                </span>
                <a
                  href={baseCamp.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg bg-flame-600 hover:bg-flame-500 text-white text-[11px] font-bold uppercase font-display flex items-center space-x-1.5 shadow-lg shadow-flame-600/30 transition"
                >
                  <span>{currentLang === 'es' ? 'Abrir Google Maps y Reseñas' : 'Open Maps & Reviews'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
