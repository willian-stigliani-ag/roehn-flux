import React from 'react';
import { Blinds, Grid3x3, Lightbulb, Radar, Thermometer } from 'lucide-react';
import {
  CLIMATE_FIELDS,
  CategorySummaryCounts,
  DeviceFieldConfig,
  KEYPAD_FAMILIES,
  LIGHTING_FIELDS,
  SENSOR_FIELDS,
  SHADE_FIELDS,
} from '../domain/devices';
import { DeviceType, ProjectInputs } from '../types';
import { CounterInput } from './CounterInput';
import { CategoryAccordion } from './specifier/CategoryAccordion';
import { SpecifierSummaryBar } from './specifier/SpecifierSummaryBar';

export type CategoryAccordionId = 'lighting' | 'shades' | 'climate' | 'interfaces' | 'sensors';
export type { CategorySummaryCounts };

interface SpecifierViewProps {
  inputs: ProjectInputs;
  loading: boolean;
  error: string | null;
  totalDevices: number;
  counts: CategorySummaryCounts;
  autoCollapse: boolean;
  expandedCategories: CategoryAccordionId[];
  onToggleAutoCollapse: () => void;
  onToggleCategory: (id: CategoryAccordionId) => void;
  onCountChange: (type: DeviceType, val: number) => void;
  onTextChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearAll: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isDeviceDisabled: (deviceType: DeviceType) => boolean;
  getCatalogDescription: (deviceType: DeviceType, fallback: string) => string;
}

export const SpecifierView: React.FC<SpecifierViewProps> = ({
  inputs,
  loading,
  error,
  totalDevices,
  counts,
  autoCollapse,
  expandedCategories,
  onToggleAutoCollapse,
  onToggleCategory,
  onCountChange,
  onTextChange,
  onClearAll,
  onSubmit,
  isDeviceDisabled,
  getCatalogDescription,
}) => {
  const { lightingCount, shadeCount, climateCount, keypadCount, sensorCount } = counts;

  const renderCounterField = (field: DeviceFieldConfig) => {
    const sublabel = field.useCatalogMetadata
      ? getCatalogDescription(field.type, field.sublabel)
      : field.sublabel;

    const handleChange = (val: number) => {
      const clamped =
        field.max !== undefined ? Math.min(field.max, Math.max(0, val)) : val;
      onCountChange(field.type, clamped);
    };

    return (
      <CounterInput
        key={field.type}
        label={field.label}
        sublabel={sublabel}
        value={inputs.counts[field.type]}
        onChange={handleChange}
        max={field.max}
        disabled={field.useCatalogMetadata ? isDeviceDisabled(field.type) : undefined}
      />
    );
  };

  return (
    <div className="animate-fade-in w-full">
      <form onSubmit={onSubmit} className="space-y-4 pb-24 sm:pb-20">
        {/* Informações do Projeto */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Nome do Projeto
              </label>
              <input
                type="text"
                name="projectName"
                placeholder="ex: Residência Silva"
                value={inputs.projectName}
                onChange={onTextChange}
                className="w-full px-3.5 py-2 rounded-lg bg-gray-50/70 border border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-[#746554]/20 focus:border-[#746554] outline-none text-sm transition-all shadow-2xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Integrador Responsável
              </label>
              <input
                type="text"
                name="integratorName"
                placeholder="ex: Tech Soluções Ltda."
                value={inputs.integratorName}
                onChange={onTextChange}
                className="w-full px-3.5 py-2 rounded-lg bg-gray-50/70 border border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-[#746554]/20 focus:border-[#746554] outline-none text-sm transition-all shadow-2xs"
              />
            </div>
          </div>
        </div>

        {/* Cabeçalho da Seção de Categorias com Toggle Switch 'Recolher automaticamente' */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Categorias de Dispositivos
          </span>
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <span className="text-xs font-medium text-gray-600">
              Recolher automaticamente
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={autoCollapse}
              onClick={onToggleAutoCollapse}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                autoCollapse ? 'bg-[#746554]' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                  autoCollapse ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </label>
        </div>

        {/* Categorias com Containers Expansíveis (Accordion) */}
        <div className="space-y-3">
          {/* 1. Iluminação */}
          <CategoryAccordion
            title="Iluminação"
            icon={<Lightbulb size={18} />}
            isExpanded={expandedCategories.includes('lighting')}
            onToggle={() => onToggleCategory('lighting')}
            count={lightingCount}
            singularLabel="circuito"
            pluralLabel="circuitos"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {LIGHTING_FIELDS.map(renderCounterField)}
            </div>
          </CategoryAccordion>

          {/* 2. Persianas & Cortinas */}
          <CategoryAccordion
            title="Persianas & Cortinas"
            icon={<Blinds size={18} />}
            isExpanded={expandedCategories.includes('shades')}
            onToggle={() => onToggleCategory('shades')}
            count={shadeCount}
            singularLabel="persiana"
            pluralLabel="persianas"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {SHADE_FIELDS.map(renderCounterField)}
            </div>
          </CategoryAccordion>

          {/* 3. Climatização */}
          <CategoryAccordion
            title="Climatização"
            icon={<Thermometer size={18} />}
            isExpanded={expandedCategories.includes('climate')}
            onToggle={() => onToggleCategory('climate')}
            count={climateCount}
            singularLabel="zona"
            pluralLabel="zonas"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {CLIMATE_FIELDS.map(renderCounterField)}
            </div>
          </CategoryAccordion>

          {/* 4. Interfaces de Usuário */}
          <CategoryAccordion
            title="Interfaces de Usuário"
            icon={<Grid3x3 size={18} />}
            isExpanded={expandedCategories.includes('interfaces')}
            onToggle={() => onToggleCategory('interfaces')}
            count={keypadCount}
            singularLabel="teclado"
            pluralLabel="teclados"
            bodyClassName="p-4 sm:p-5 pt-3 border-t border-gray-100 animate-fade-in space-y-4"
          >
            {KEYPAD_FAMILIES.map((family) => {
              const familyCount = counts[family.countKey];
              return (
                <div key={family.id} className="space-y-2">
                  <div className="h-5 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      {family.title}
                    </span>
                    {familyCount > 0 && (
                      <span className="text-[11px] font-medium leading-none text-gray-500">
                        {familyCount} {familyCount === 1 ? 'item' : 'itens'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {family.devices.map(renderCounterField)}
                  </div>
                </div>
              );
            })}
          </CategoryAccordion>

          {/* 5. Sensores */}
          <CategoryAccordion
            title="Sensores"
            icon={<Radar size={18} />}
            isExpanded={expandedCategories.includes('sensors')}
            onToggle={() => onToggleCategory('sensors')}
            count={sensorCount}
            singularLabel="sensor"
            pluralLabel="sensores"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {SENSOR_FIELDS.map(renderCounterField)}
            </div>
          </CategoryAccordion>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Barra inferior fixa com Mini-Resumo */}
        <SpecifierSummaryBar
          totalDevices={totalDevices}
          counts={counts}
          loading={loading}
          onClearAll={onClearAll}
        />
      </form>
    </div>
  );
};
