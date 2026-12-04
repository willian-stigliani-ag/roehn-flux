import React from 'react';
import {
  Blinds,
  CheckCircle2,
  EthernetPort,
  Grid3x3,
  Hash,
  Lightbulb,
  Network,
  Radar,
  Thermometer,
  Zap,
} from 'lucide-react';
import { SpecificationResult } from '../../types';

interface ResultSummaryCardProps {
  data: SpecificationResult;
  projectName: string;
  integratorName?: string;
}

interface ScopeStatTileProps {
  icon: React.ReactNode;
  label: string;
  value: number;
}

const ScopeStatTile: React.FC<ScopeStatTileProps> = ({ icon, label, value }) => (
  <div className="flex items-start gap-2 bg-white/5 py-1 px-2 rounded border border-white/5 min-w-0">
    {icon}
    <div className="min-w-0 flex-1">
      <div className="text-[9px] text-brand-100 uppercase tracking-wide truncate">{label}</div>
      <div className="font-bold text-xs sm:text-sm text-white truncate">{value}</div>
    </div>
  </div>
);

interface ResourceStatTileProps {
  icon: React.ReactNode;
  label: string;
  consumedLabel: string | number;
  suppliedLabel: string | number;
  isOverLimit: boolean;
}

const ResourceStatTile: React.FC<ResourceStatTileProps> = ({
  icon,
  label,
  consumedLabel,
  suppliedLabel,
  isOverLimit,
}) => (
  <div className="flex items-start gap-2 bg-white/5 py-1 px-2 rounded border border-white/5 min-w-0">
    {icon}
    <div className="min-w-0 flex-1">
      <div className="text-[9px] text-brand-100 uppercase tracking-wide truncate">{label}</div>
      <div
        className={`font-bold text-xs sm:text-sm truncate ${
          isOverLimit ? 'text-red-400' : 'text-white'
        }`}
      >
        {consumedLabel}{' '}
        <span className="text-[10px] font-normal text-brand-200">/ {suppliedLabel}</span>
      </div>
    </div>
  </div>
);

export const ResultSummaryCard: React.FC<ResultSummaryCardProps> = ({
  data,
  projectName,
  integratorName,
}) => {
  return (
    <div className="bg-gradient-to-r from-brand-600 to-brand-800 text-white rounded-xl p-3.5 sm:p-4 shadow-sm print:hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <CheckCircle2 className="w-5 h-5 text-brand-200 shrink-0" />
          <h2 className="text-base sm:text-lg font-bold leading-tight">
            Resumo Técnico do Projeto
          </h2>
          {projectName && (
            <span className="text-xs text-brand-200/90 font-normal">
              • Projeto: <strong className="font-semibold text-white">{projectName}</strong>
            </span>
          )}
          {integratorName && (
            <span className="text-xs text-brand-200/90 font-normal">
              • Integrador: <strong className="font-semibold text-white">{integratorName}</strong>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-9 gap-2.5">
        {/* Escopo do Projeto */}
        <div className="lg:col-span-5 bg-white/10 p-2 sm:p-2.5 rounded-lg border border-white/10 backdrop-blur-sm flex flex-col justify-between">
          <div className="text-[10px] text-brand-200 uppercase tracking-wider font-semibold mb-1.5">
            Escopo do Projeto
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
            <ScopeStatTile
              icon={<Lightbulb size={15} className="text-yellow-200 shrink-0 mt-0.5" />}
              label="Iluminação"
              value={data.categoryCounts.lighting}
            />
            <ScopeStatTile
              icon={<Blinds size={15} className="text-blue-200 shrink-0 mt-0.5" />}
              label="Persianas"
              value={data.categoryCounts.shading}
            />
            <ScopeStatTile
              icon={<Thermometer size={15} className="text-red-200 shrink-0 mt-0.5" />}
              label="Climatização"
              value={data.categoryCounts.climate}
            />
            <ScopeStatTile
              icon={<Grid3x3 size={15} className="text-cyan-200 shrink-0 mt-0.5" />}
              label="Keypads"
              value={data.categoryCounts.keypads}
            />
            <ScopeStatTile
              icon={<Radar size={15} className="text-orange-200 shrink-0 mt-0.5" />}
              label="Sensores"
              value={data.categoryCounts.sensors}
            />
          </div>
        </div>

        {/* Recursos do Sistema */}
        <div className="lg:col-span-4 bg-white/10 p-2 sm:p-2.5 rounded-lg border border-white/10 backdrop-blur-sm flex flex-col justify-between">
          <div className="text-[10px] text-brand-200 uppercase tracking-wider font-semibold mb-1.5">
            Recursos do Sistema
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <ResourceStatTile
              icon={<Zap size={15} className="text-amber-200 shrink-0 mt-0.5" />}
              label="Alimentação"
              consumedLabel={data.powerStats.busLPower.consumed.toFixed(1)}
              suppliedLabel={data.powerStats.busLPower.supplied.toFixed(1)}
              isOverLimit={data.powerStats.busLPower.consumed > data.powerStats.busLPower.supplied}
            />
            <ResourceStatTile
              icon={<Network size={15} className="text-emerald-200 shrink-0 mt-0.5" />}
              label="Alimentação RNET"
              consumedLabel={data.powerStats.nPower.consumed.toFixed(1)}
              suppliedLabel={data.powerStats.nPower.supplied.toFixed(1)}
              isOverLimit={data.powerStats.nPower.consumed > data.powerStats.nPower.supplied}
            />
            <ResourceStatTile
              icon={<Hash size={15} className="text-purple-200 shrink-0 mt-0.5" />}
              label="Endereços"
              consumedLabel={data.addressStats.consumed}
              suppliedLabel={data.addressStats.supplied}
              isOverLimit={data.addressStats.consumed > data.addressStats.supplied}
            />
            <ResourceStatTile
              icon={<EthernetPort size={15} className="text-blue-200 shrink-0 mt-0.5" />}
              label="Portas PNET"
              consumedLabel={data.pnetStats.consumed}
              suppliedLabel={data.pnetStats.supplied}
              isOverLimit={data.pnetStats.consumed > data.pnetStats.supplied}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
