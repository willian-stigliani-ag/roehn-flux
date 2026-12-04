import React from 'react';
import {
  ArrowRight,
  Blinds,
  Grid3x3,
  Lightbulb,
  Loader2,
  Radar,
  RotateCcw,
  Thermometer,
} from 'lucide-react';
import { CategorySummaryCounts } from '../../domain/devices';

interface SpecifierSummaryBarProps {
  totalDevices: number;
  counts: CategorySummaryCounts;
  loading: boolean;
  onClearAll: () => void;
}

export const SpecifierSummaryBar: React.FC<SpecifierSummaryBarProps> = ({
  totalDevices,
  counts,
  loading,
  onClearAll,
}) => {
  const { lightingCount, shadeCount, climateCount, keypadCount, sensorCount } = counts;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] print:hidden">
      <div className="mx-auto px-2 sm:px-4 py-2.5 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-3 max-w-[98%] 2xl:max-w-[1920px]">
        <div className="flex items-center gap-3 w-full md:w-auto min-w-0">
          <div
            className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center font-bold text-sm transition-colors ${
              totalDevices > 0
                ? 'bg-[#746554] text-white shadow-2xs'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {totalDevices}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-gray-900 leading-none">
                {totalDevices === 0
                  ? 'Nenhum dispositivo adicionado'
                  : `${totalDevices} ${
                      totalDevices === 1
                        ? 'dispositivo configurado'
                        : 'dispositivos configurados'
                    }`}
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
                    <span>
                      {shadeCount} {shadeCount === 1 ? 'persiana' : 'persianas'}
                    </span>
                  </span>
                )}
                {climateCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-red-50 text-red-900 border border-red-200/80">
                    <Thermometer size={12} className="text-red-600 shrink-0" />
                    <span>
                      {climateCount} {climateCount === 1 ? 'zona clim.' : 'zonas clim.'}
                    </span>
                  </span>
                )}
                {keypadCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#746554]/10 text-[#746554] border border-[#746554]/25">
                    <Grid3x3 size={12} className="text-[#746554] shrink-0" />
                    <span>
                      {keypadCount} {keypadCount === 1 ? 'teclado' : 'teclados'}
                    </span>
                  </span>
                )}
                {sensorCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-50 text-purple-900 border border-purple-200/80">
                    <Radar size={12} className="text-purple-600 shrink-0" />
                    <span>
                      {sensorCount} {sensorCount === 1 ? 'sensor' : 'sensores'}
                    </span>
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
  );
};
