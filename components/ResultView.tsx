import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, FileSpreadsheet, Pencil, RefreshCcw } from 'lucide-react';
import { MAX_RNET_ADDRESSES } from '../domain/devices';
import {
  copyTextToClipboard,
  exportBomToExcel,
  formatBomAsText,
  groupAndSortBomItems,
} from '../services/bomExport';
import { SpecificationResult } from '../types';
import { BomGroupTable } from './result/BomGroupTable';
import { CapacityAlertCard } from './result/CapacityAlertCard';
import { ResultSummaryCard } from './result/ResultSummaryCard';

interface ResultViewProps {
  data: SpecificationResult;
  projectName: string;
  integratorName?: string;
  onReset: () => void; // Used for "Edit Scope"
  onNewProject: () => void; // Used for "New Specification"
  showReasoning: boolean;
}

export const ResultView: React.FC<ResultViewProps> = ({
  data,
  projectName,
  integratorName,
  onReset,
  onNewProject,
  showReasoning,
}) => {
  const [copied, setCopied] = useState(false);

  const groupedItems = useMemo(() => groupAndSortBomItems(data.items), [data.items]);
  const finnoAirErrorItem = useMemo(
    () => data.items.find((i) => i.sku === 'ERROR-FINNO-AIR-LIMIT'),
    [data.items]
  );

  const handleExportExcel = () => {
    exportBomToExcel({ groupedItems, projectName, integratorName });
  };

  const handleCopyText = async () => {
    const fullText = formatBomAsText({
      groupedItems,
      allItems: data.items,
      projectName,
      integratorName,
      showReasoning,
    });
    await copyTextToClipboard(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-4 pb-24 sm:pb-20 animate-fade-in relative">
      {/* Screen Content (Visible) */}
      <div id="screen-content" className="space-y-3.5">
        {/* Aviso de Responsabilidade Técnica (Topo da Página - Compacto) */}
        <div
          id="disclaimer-content"
          className="bg-amber-50/90 border border-amber-200/90 rounded-lg px-3.5 py-2 text-xs text-amber-900 flex items-center gap-2.5 shadow-2xs"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <div className="leading-snug">
            <span className="font-semibold text-amber-950 mr-1">
              Aviso de Responsabilidade Técnica:
            </span>
            <span className="text-amber-900/85">
              Especificação gerada automaticamente com base em padrões de engenharia. Revise esta
              lista de materiais para garantir atendimento a todos os requisitos técnicos do
              projeto antes da aquisição ou instalação.
            </span>
          </div>
        </div>

        {/* Card Resumo de Especificação Gerada (Compacto) */}
        <ResultSummaryCard
          data={data}
          projectName={projectName}
          integratorName={integratorName}
        />

        {data.addressStats.consumed > MAX_RNET_ADDRESSES ? (
          <CapacityAlertCard
            tone="warning"
            title="Limite de Capacidade Excedido"
            message="O escopo informado é maior do que as capacidades atuais desta ferramenta. Entre em contato com o Suporte Técnico ROEHN para uma cotação especializada."
            onReset={onReset}
          />
        ) : finnoAirErrorItem ? (
          <CapacityAlertCard
            tone="error"
            title="Limite de Keypads Finno Air Excedido"
            message={finnoAirErrorItem.description}
            onReset={onReset}
          />
        ) : (
          <BomGroupTable groupedItems={groupedItems} showReasoning={showReasoning} />
        )}
      </div>

      {/* Barra inferior fixa com ações */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] print:hidden">
        <div className="mx-auto px-2 sm:px-4 py-2.5 sm:py-3 flex flex-col sm:flex-row items-center justify-between gap-3 max-w-[98%] 2xl:max-w-[1920px]">
          {/* Lado esquerdo: opções de editar escopo ou criar novo */}
          <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            <button
              onClick={onReset}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-all shadow-2xs cursor-pointer active:scale-98"
            >
              <Pencil size={15} />
              <span>Editar escopo</span>
            </button>
            <button
              onClick={onNewProject}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 hover:text-red-600 text-gray-700 text-sm font-semibold transition-all shadow-2xs cursor-pointer active:scale-98"
            >
              <RefreshCcw size={15} />
              <span>Criar novo</span>
            </button>
          </div>

          {/* Lado direito: opções de copiar e exportar */}
          <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleCopyText}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-3 rounded-lg border text-sm font-semibold transition-all shadow-2xs cursor-pointer active:scale-98 ${
                copied
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-white hover:bg-gray-50 border-gray-300 text-gray-700'
              }`}
              title="Copiar lista de materiais e aviso técnico"
            >
              {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-[#746554] hover:bg-[#635647] active:scale-98 text-white font-semibold rounded-lg shadow-sm transition-all text-sm cursor-pointer"
              title="Exportar lista de materiais para planilha Excel (.xlsx)"
            >
              <FileSpreadsheet size={16} />
              <span>Exportar para Excel</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};