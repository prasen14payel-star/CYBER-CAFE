import React from 'react';
import {
  Vote,
  Fingerprint,
  CreditCard,
  MapPin,
  HeartHandshake,
  Car,
  Landmark,
  ArrowUpRight,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/portalData';
import { ServiceCategory } from '../types/portal';

interface ServiceCategoriesGridProps {
  onSelectCategory: (category: ServiceCategory) => void;
}

const ICON_MAP = {
  Vote,
  Fingerprint,
  CreditCard,
  MapPin,
  HeartHandshake,
  Car,
  Landmark,
};

const ACCENT_RING: Record<ServiceCategory['accentColor'], string> = {
  cyan: 'text-cyan-400 bg-cyan-500/10',
  emerald: 'text-emerald-400 bg-emerald-500/10',
  sky: 'text-sky-400 bg-sky-500/10',
  amber: 'text-amber-400 bg-amber-500/10',
  teal: 'text-teal-400 bg-teal-500/10',
  indigo: 'text-indigo-400 bg-indigo-500/10',
  violet: 'text-violet-400 bg-violet-500/10',
};

export const ServiceCategoriesGrid: React.FC<ServiceCategoriesGridProps> = ({
  onSelectCategory,
}) => {
  return (
    <section id="services" className="py-12 sm:py-16 border-b border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Citizen Digital Portal · Self-Healing Official Links
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Government &amp; Utility Digital Services
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Select any service card to view sub-tasks, required documents, and verify live official government URLs.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SERVICE_CATEGORIES.map((category) => {
            const IconComponent = ICON_MAP[category.iconName];
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                className="group glass-surface flex flex-col justify-between rounded-2xl p-5 text-left transition-all duration-150 hover:border-cyan-400/50 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${ACCENT_RING[category.accentColor]}`}
                    >
                      <IconComponent className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <ArrowUpRight
                      className="h-4.5 w-4.5 text-slate-500 group-hover:text-cyan-400 transition-colors"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-white group-hover:text-cyan-300 transition-colors">
                    {category.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {category.shortDesc}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                  <span className="tabular-nums">{category.tasks.length} Official Portals</span>
                  <span className="font-medium text-cyan-400 group-hover:text-cyan-300">
                    Open Menu
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
