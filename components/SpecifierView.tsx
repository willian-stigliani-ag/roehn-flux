import React from 'react';
import { ProjectInputs, DeviceType } from '../types';
import { CounterInput } from './CounterInput';
import { 
  Lightbulb, 
  Blinds, 
  Thermometer, 
  ArrowRight, 
  Loader2, 
  Grid3x3, 
  Radar, 
  RotateCcw, 
  ChevronDown 
} from 'lucide-react';

export type CategoryAccordionId = 'lighting' | 'shades' | 'climate' | 'interfaces' | 'sensors';

export interface CategorySummaryCounts {
  lightingCount: number;
  shadeCount: number;
  climateCount: number;
  quanticaCount: number;
  finnoCount: number;
  bianniCount: number;
  ionCount: number;
  keypadCount: number;
  sensorCount: number;
}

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
  getCatalogDescription
}) => {
  const {
    lightingCount,
    shadeCount,
    climateCount,
    quanticaCount,
    finnoCount,
    bianniCount,
    ionCount,
    keypadCount,
    sensorCount
  } = counts;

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
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => onToggleCategory('lighting')}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-2.5 font-bold text-xs sm:text-sm text-gray-800 uppercase tracking-wider">
                <div className={`p-1.5 rounded-lg transition-colors ${
                  expandedCategories.includes('lighting') ? 'bg-[#746554]/10 text-[#746554]' : 'bg-gray-100 text-gray-700'
                }`}>
                  <Lightbulb size={18} />
                </div>
                <span>Iluminação</span>
              </div>
              <div className="flex items-center gap-2.5">
                {lightingCount > 0 && (
                  <span className="h-5 inline-flex items-center px-2.5 text-xs font-semibold leading-none text-neutral-900 bg-gray-100 rounded-full border border-gray-200/80">
                    {lightingCount} {lightingCount === 1 ? 'circuito' : 'circuitos'}
                  </span>
                )}
                <ChevronDown 
                  size={18} 
                  className={`text-gray-400 transition-transform duration-200 ${
                    expandedCategories.includes('lighting') ? 'rotate-180 text-gray-700' : ''
                  }`} 
                />
              </div>
            </button>

            {expandedCategories.includes('lighting') && (
              <div className="p-4 sm:p-5 pt-1 sm:pt-2 border-t border-gray-100 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <CounterInput 
                    label="Circuito Dimmer"
                    sublabel="Circuitos de acionamento dimerizável"
                    value={inputs.counts[DeviceType.LIGHT_DIMMER]} 
                    onChange={(v) => onCountChange(DeviceType.LIGHT_DIMMER, v)}
                  />
                  <CounterInput 
                    label="Circuito Liga/Desliga"
                    sublabel="Circuitos de acionamento simples"
                    value={inputs.counts[DeviceType.LIGHT_ONOFF]} 
                    onChange={(v) => onCountChange(DeviceType.LIGHT_ONOFF, v)}
                  />
                  <CounterInput 
                    label="Circuito PWM"
                    sublabel="Circuitos de Fitas LED luminárias de controle PWM"
                    value={inputs.counts[DeviceType.LIGHT_PWM]} 
                    onChange={(v) => onCountChange(DeviceType.LIGHT_PWM, v)}
                  />
                  <CounterInput 
                    label="Circuito DALI"
                    sublabel="Circuitos com drivers endereçáveis DALI"
                    value={inputs.counts[DeviceType.LIGHT_DALI]} 
                    onChange={(v) => onCountChange(DeviceType.LIGHT_DALI, v)}
                  />
                  <CounterInput 
                    label="Circuito 0-10V"
                    sublabel="Circuitos de controle analógico 0-10V"
                    value={inputs.counts[DeviceType.LIGHT_0_10V]} 
                    onChange={(v) => onCountChange(DeviceType.LIGHT_0_10V, v)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 2. Persianas & Cortinas */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => onToggleCategory('shades')}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-2.5 font-bold text-xs sm:text-sm text-gray-800 uppercase tracking-wider">
                <div className={`p-1.5 rounded-lg transition-colors ${
                  expandedCategories.includes('shades') ? 'bg-[#746554]/10 text-[#746554]' : 'bg-gray-100 text-gray-700'
                }`}>
                  <Blinds size={18} />
                </div>
                <span>Persianas & Cortinas</span>
              </div>
              <div className="flex items-center gap-2.5">
                {shadeCount > 0 && (
                  <span className="h-5 inline-flex items-center px-2.5 text-xs font-semibold leading-none text-neutral-900 bg-gray-100 rounded-full border border-gray-200/80">
                    {shadeCount} {shadeCount === 1 ? 'persiana' : 'persianas'}
                  </span>
                )}
                <ChevronDown 
                  size={18} 
                  className={`text-gray-400 transition-transform duration-200 ${
                    expandedCategories.includes('shades') ? 'rotate-180 text-gray-700' : ''
                  }`} 
                />
              </div>
            </button>

            {expandedCategories.includes('shades') && (
              <div className="p-4 sm:p-5 pt-1 sm:pt-2 border-t border-gray-100 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <CounterInput 
                    label="Cortina com Fio"
                    sublabel="Cortinas ou persianas motorizadas"
                    value={inputs.counts[DeviceType.SHADE_WIRED]} 
                    onChange={(v) => onCountChange(DeviceType.SHADE_WIRED, v)}
                  />
                  <CounterInput 
                    label="Cortina sem Fio"
                    sublabel="Cortinas motorizadas com controle via RF"
                    value={inputs.counts[DeviceType.SHADE_WIRELESS]} 
                    onChange={(v) => onCountChange(DeviceType.SHADE_WIRELESS, v)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Climatização */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => onToggleCategory('climate')}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-2.5 font-bold text-xs sm:text-sm text-gray-800 uppercase tracking-wider">
                <div className={`p-1.5 rounded-lg transition-colors ${
                  expandedCategories.includes('climate') ? 'bg-[#746554]/10 text-[#746554]' : 'bg-gray-100 text-gray-700'
                }`}>
                  <Thermometer size={18} />
                </div>
                <span>Climatização</span>
              </div>
              <div className="flex items-center gap-2.5">
                {climateCount > 0 && (
                  <span className="h-5 inline-flex items-center px-2.5 text-xs font-semibold leading-none text-neutral-900 bg-gray-100 rounded-full border border-gray-200/80">
                    {climateCount} {climateCount === 1 ? 'zona' : 'zonas'}
                  </span>
                )}
                <ChevronDown 
                  size={18} 
                  className={`text-gray-400 transition-transform duration-200 ${
                    expandedCategories.includes('climate') ? 'rotate-180 text-gray-700' : ''
                  }`} 
                />
              </div>
            </button>

            {expandedCategories.includes('climate') && (
              <div className="p-4 sm:p-5 pt-1 sm:pt-2 border-t border-gray-100 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <CounterInput 
                    label="Ar-condicionado IR"
                    sublabel="Splits de ar-condicionado com controle IR"
                    value={inputs.counts[DeviceType.CLIMATE_IR]} 
                    onChange={(v) => onCountChange(DeviceType.CLIMATE_IR, v)}
                  />
                  <CounterInput 
                    label="Ar-condicionado VRV/VRF"
                    sublabel="Evaporadoras de ar-condicionado centralizado"
                    value={inputs.counts[DeviceType.CLIMATE_VRV]} 
                    onChange={(v) => onCountChange(DeviceType.CLIMATE_VRV, v)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Interfaces de Usuário */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => onToggleCategory('interfaces')}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-2.5 font-bold text-xs sm:text-sm text-gray-800 uppercase tracking-wider">
                <div className={`p-1.5 rounded-lg transition-colors ${
                  expandedCategories.includes('interfaces') ? 'bg-[#746554]/10 text-[#746554]' : 'bg-gray-100 text-gray-700'
                }`}>
                  <Grid3x3 size={18} />
                </div>
                <span>Interfaces de Usuário</span>
              </div>
              <div className="flex items-center gap-2.5">
                {keypadCount > 0 && (
                  <span className="h-5 inline-flex items-center px-2.5 text-xs font-semibold leading-none text-neutral-900 bg-gray-100 rounded-full border border-gray-200/80">
                    {keypadCount} {keypadCount === 1 ? 'teclado' : 'teclados'}
                  </span>
                )}
                <ChevronDown 
                  size={18} 
                  className={`text-gray-400 transition-transform duration-200 ${
                    expandedCategories.includes('interfaces') ? 'rotate-180 text-gray-700' : ''
                  }`} 
                />
              </div>
            </button>

            {expandedCategories.includes('interfaces') && (
              <div className="p-4 sm:p-5 pt-3 border-t border-gray-100 animate-fade-in space-y-4">
                {/* Família QUANTICA */}
                <div className="space-y-2">
                  <div className="h-5 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Família QUANTICA
                    </span>
                    {quanticaCount > 0 && (
                      <span className="text-[11px] font-medium leading-none text-gray-500">
                        {quanticaCount} {quanticaCount === 1 ? 'item' : 'itens'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    <CounterInput 
                      label="Keypad"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_QUANTICA_K, 'Keypad série Quantica K')}
                      value={inputs.counts[DeviceType.KEYPAD_QUANTICA_K]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_QUANTICA_K, v)}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_QUANTICA_K)}
                    />
                    <CounterInput 
                      label="Pulsador"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_QUANTICA_P, 'Pulsador série Quantica P')}
                      value={inputs.counts[DeviceType.KEYPAD_QUANTICA_P]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_QUANTICA_P, v)}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_QUANTICA_P)}
                    />
                    <CounterInput 
                      label="Thermopad"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_QUANTICA_THERMOPAD, 'Thermopad Quantica')}
                      value={inputs.counts[DeviceType.KEYPAD_QUANTICA_THERMOPAD]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_QUANTICA_THERMOPAD, v)}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_QUANTICA_THERMOPAD)}
                    />
                  </div>
                </div>

                {/* Família FINNO */}
                <div className="space-y-2">
                  <div className="h-5 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Família FINNO
                    </span>
                    {finnoCount > 0 && (
                      <span className="text-[11px] font-medium leading-none text-gray-500">
                        {finnoCount} {finnoCount === 1 ? 'item' : 'itens'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    <CounterInput 
                      label="Keypad"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_FINNO_K, 'Keypad série Finno K')}
                      value={inputs.counts[DeviceType.KEYPAD_FINNO_K]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_FINNO_K, v)}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_FINNO_K)}
                    />
                    <CounterInput 
                      label="Air"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_FINNO_AIR, 'Keypad série Finno Air')}
                      value={inputs.counts[DeviceType.KEYPAD_FINNO_AIR]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_FINNO_AIR, Math.min(32, Math.max(0, v)))}
                      max={32}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_FINNO_AIR)}
                    />
                    <CounterInput 
                      label="Pulsador"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_FINNO_P, 'Pulsador série Finno P')}
                      value={inputs.counts[DeviceType.KEYPAD_FINNO_P]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_FINNO_P, v)}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_FINNO_P)}
                    />
                  </div>
                </div>

                {/* Família BIANNI */}
                <div className="space-y-2">
                  <div className="h-5 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Família BIANNI
                    </span>
                    {bianniCount > 0 && (
                      <span className="text-[11px] font-medium leading-none text-gray-500">
                        {bianniCount} {bianniCount === 1 ? 'item' : 'itens'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    <CounterInput 
                      label="Keypad"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_BIANNI_K, 'Keypad série Bianni')}
                      value={inputs.counts[DeviceType.KEYPAD_BIANNI_K]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_BIANNI_K, v)}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_BIANNI_K)}
                    />
                  </div>
                </div>

                {/* Família ION */}
                <div className="space-y-2">
                  <div className="h-5 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Família ION
                    </span>
                    {ionCount > 0 && (
                      <span className="text-[11px] font-medium leading-none text-gray-500">
                        {ionCount} {ionCount === 1 ? 'item' : 'itens'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    <CounterInput 
                      label="Keypad"
                      sublabel={getCatalogDescription(DeviceType.KEYPAD_ION, 'Keypad série ION')}
                      value={inputs.counts[DeviceType.KEYPAD_ION]} 
                      onChange={(v) => onCountChange(DeviceType.KEYPAD_ION, v)}
                      disabled={isDeviceDisabled(DeviceType.KEYPAD_ION)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 5. Sensores */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => onToggleCategory('sensors')}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-2.5 font-bold text-xs sm:text-sm text-gray-800 uppercase tracking-wider">
                <div className={`p-1.5 rounded-lg transition-colors ${
                  expandedCategories.includes('sensors') ? 'bg-[#746554]/10 text-[#746554]' : 'bg-gray-100 text-gray-700'
                }`}>
                  <Radar size={18} />
                </div>
                <span>Sensores</span>
              </div>
              <div className="flex items-center gap-2.5">
                {sensorCount > 0 && (
                  <span className="h-5 inline-flex items-center px-2.5 text-xs font-semibold leading-none text-neutral-900 bg-gray-100 rounded-full border border-gray-200/80">
                    {sensorCount} {sensorCount === 1 ? 'sensor' : 'sensores'}
                  </span>
                )}
                <ChevronDown 
                  size={18} 
                  className={`text-gray-400 transition-transform duration-200 ${
                    expandedCategories.includes('sensors') ? 'rotate-180 text-gray-700' : ''
                  }`} 
                />
              </div>
            </button>

            {expandedCategories.includes('sensors') && (
              <div className="p-4 sm:p-5 pt-1 sm:pt-2 border-t border-gray-100 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <CounterInput 
                    label="Widelux"
                    sublabel={getCatalogDescription(DeviceType.SENSOR_WIDELUX, 'Sensor avançado de luz e movimento')}
                    value={inputs.counts[DeviceType.SENSOR_WIDELUX]} 
                    onChange={(v) => onCountChange(DeviceType.SENSOR_WIDELUX, v)}
                    disabled={isDeviceDisabled(DeviceType.SENSOR_WIDELUX)}
                  />
                  <CounterInput 
                    label="X-Ray"
                    sublabel={getCatalogDescription(DeviceType.SENSOR_XRAY, 'Sensor de temperatura e qualidade do ar')}
                    value={inputs.counts[DeviceType.SENSOR_XRAY]} 
                    onChange={(v) => onCountChange(DeviceType.SENSOR_XRAY, v)}
                    disabled={isDeviceDisabled(DeviceType.SENSOR_XRAY)}
                  />
                  <CounterInput 
                    label="Nano"
                    sublabel={getCatalogDescription(DeviceType.SENSOR_NANO, 'Sensor de movimento simples')}
                    value={inputs.counts[DeviceType.SENSOR_NANO]} 
                    onChange={(v) => onCountChange(DeviceType.SENSOR_NANO, v)}
                    disabled={isDeviceDisabled(DeviceType.SENSOR_NANO)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Barra inferior fixa (como o header) com Mini-Resumo */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] print:hidden">
          <div className="mx-auto px-2 sm:px-4 py-2.5 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-3 max-w-[98%] 2xl:max-w-[1920px]">
            <div className="flex items-center gap-3 w-full md:w-auto min-w-0">
              <div className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center font-bold text-sm transition-colors ${
                totalDevices > 0 ? 'bg-[#746554] text-white shadow-2xs' : 'bg-gray-100 text-gray-400'
              }`}>
                {totalDevices}
              </div>
              
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900 leading-none">
                    {totalDevices === 0 
                      ? 'Nenhum dispositivo adicionado' 
                      : `${totalDevices} ${totalDevices === 1 ? 'dispositivo configurado' : 'dispositivos configurados'}`}
                  </span>
                  {totalDevices > 0 && (
                    <button
                      type="button"
                      onClick={onClearAll}
                      className="text-xs text-gray-400 hover:text-red-600 transition-colors inline-flex items-center gap-1 cursor-pointer font-normal"
                      title="Limpar todos os campos"
                    >
                      <RotateCcw size={12} /> Limpar
                    </button>
                  )}
                </div>

                {/* Mini-resumo de categorias ativas */}
                {totalDevices > 0 ? (
                  <div className="flex items-center gap-1.5 flex-wrap mt-1">
                    {lightingCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/80">
                        <Lightbulb size={12} className="text-amber-600 shrink-0" />
                        <span>{lightingCount} iluminação</span>
                      </span>
                    )}
                    {shadeCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-900 border border-blue-200/80">
                        <Blinds size={12} className="text-blue-600 shrink-0" />
                        <span>{shadeCount} {shadeCount === 1 ? 'persiana' : 'persianas'}</span>
                      </span>
                    )}
                    {climateCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-red-50 text-red-900 border border-red-200/80">
                        <Thermometer size={12} className="text-red-600 shrink-0" />
                        <span>{climateCount} {climateCount === 1 ? 'zona clim.' : 'zonas clim.'}</span>
                      </span>
                    )}
                    {keypadCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#746554]/10 text-[#746554] border border-[#746554]/25">
                        <Grid3x3 size={12} className="text-[#746554] shrink-0" />
                        <span>{keypadCount} {keypadCount === 1 ? 'teclado' : 'teclados'}</span>
                      </span>
                    )}
                    {sensorCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-50 text-purple-900 border border-purple-200/80">
                        <Radar size={12} className="text-purple-600 shrink-0" />
                        <span>{sensorCount} {sensorCount === 1 ? 'sensor' : 'sensores'}</span>
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-gray-500 mt-0.5">
                    Adicione circuitos e dispositivos acima para calcular o hardware
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || totalDevices === 0}
              className="w-full md:w-auto px-6 py-2.5 sm:py-3 bg-[#746554] hover:bg-[#635647] active:scale-98 text-white font-semibold rounded-lg shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#746554] flex items-center justify-center gap-2 cursor-pointer text-sm shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} /> Calculando...
                </>
              ) : (
                <>
                  Gerar Especificação <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
