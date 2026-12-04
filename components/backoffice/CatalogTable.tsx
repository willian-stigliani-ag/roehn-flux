import React from 'react';
import { Database, Pencil, Trash2, Zap } from 'lucide-react';
import { formatProductCode } from '../../domain/devices';
import { Product } from '../../types';

interface CatalogTableProps {
  products: Product[];
  hasSearchTerm: boolean;
  onEdit: (product: Product) => void;
  onRemove: (id: number) => void;
  onToggleActive: (product: Product) => void;
  onClearFilters: () => void;
}

export const CatalogTable: React.FC<CatalogTableProps> = ({
  products,
  hasSearchTerm,
  onEdit,
  onRemove,
  onToggleActive,
  onClearFilters,
}) => {
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-2xs relative">
      <table className="w-full text-left text-xs border-separate border-spacing-0">
        <thead className="text-gray-700 uppercase font-bold text-[11px] tracking-wider select-none bg-neutral-50">
          <tr>
            {/* Fixed Column 1: Código */}
            <th className="sticky left-0 z-20 bg-neutral-100 px-3 py-2.5 border-b-2 border-r border-gray-300 w-16 min-w-[64px] max-w-[64px]">
              Código
            </th>
            {/* Fixed Column 2: Marca */}
            <th className="sticky left-16 z-20 bg-neutral-100 px-3 py-2.5 border-b-2 border-r border-gray-300 w-20 min-w-[80px] max-w-[80px]">
              Marca
            </th>
            {/* Fixed Column 3: Modelo */}
            <th className="sticky left-36 z-20 bg-neutral-100 px-3 py-2.5 border-b-2 border-r-2 border-gray-300 w-40 min-w-[160px] max-w-[160px] shadow-[4px_0_10px_-2px_rgba(0,0,0,0.1)]">
              Modelo
            </th>

            <th className="bg-neutral-50 px-2.5 py-2.5 border-b-2 border-r border-gray-200 text-center w-24 min-w-[96px]">
              Status
            </th>
            <th className="bg-neutral-50 px-3 py-2.5 border-b-2 border-r border-gray-200 min-w-[200px]">
              Descrição
            </th>
            <th className="bg-neutral-50 px-3 py-2.5 border-b-2 border-r border-gray-200 min-w-[120px]">
              Categoria
            </th>
            <th className="bg-neutral-50 px-3 py-2.5 border-b-2 border-r border-gray-200 min-w-[140px]">
              Tipo
            </th>
            <th
              className="bg-neutral-50 px-2 py-2.5 border-b-2 border-r border-gray-200 text-center w-12 min-w-[48px]"
              title="Requer Fonte Dedicada"
            >
              <Zap size={14} className="mx-auto text-amber-500" />
            </th>
            <th className="bg-neutral-50 px-2 py-2.5 border-b-2 border-r border-gray-200 text-center w-16 min-w-[64px]">
              Canais
            </th>

            {/* Supplies */}
            <th
              className="bg-emerald-50 text-emerald-900 px-2 py-2.5 border-b-2 border-r border-emerald-200 text-center font-bold min-w-[84px]"
              title="Capacidade Fornecida: LPower"
            >
              + LPower
            </th>
            <th
              className="bg-emerald-50 text-emerald-900 px-2 py-2.5 border-b-2 border-r border-emerald-200 text-center font-bold min-w-[84px]"
              title="Capacidade Fornecida: NPower"
            >
              + NPower
            </th>
            <th
              className="bg-emerald-50 text-emerald-900 px-2 py-2.5 border-b-2 border-r border-emerald-200 text-center font-bold min-w-[76px]"
              title="Endereços RNET Fornecidos"
            >
              + Endr
            </th>
            <th
              className="bg-emerald-50 text-emerald-900 px-2 py-2.5 border-b-2 border-r border-emerald-200 text-center font-bold min-w-[76px]"
              title="Portas PNET Fornecidas"
            >
              + PNET
            </th>

            {/* Consumes */}
            <th
              className="bg-amber-50 text-amber-900 px-2 py-2.5 border-b-2 border-r border-amber-200 text-center font-bold min-w-[84px]"
              title="Demanda de Consumo: LPower"
            >
              - LPower
            </th>
            <th
              className="bg-amber-50 text-amber-900 px-2 py-2.5 border-b-2 border-r border-amber-200 text-center font-bold min-w-[84px]"
              title="Demanda de Consumo: NPower"
            >
              - NPower
            </th>
            <th
              className="bg-amber-50 text-amber-900 px-2 py-2.5 border-b-2 border-r border-amber-200 text-center font-bold min-w-[76px]"
              title="Endereços RNET Consumidos"
            >
              - Endr
            </th>
            <th
              className="bg-amber-50 text-amber-900 px-2 py-2.5 border-b-2 border-r border-amber-200 text-center font-bold min-w-[76px]"
              title="Portas PNET Consumidas"
            >
              - PNET
            </th>

            {/* Actions */}
            <th className="bg-neutral-50 px-3 py-2.5 border-b-2 border-gray-200 w-24 min-w-[96px] text-center">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.map((product) => (
            <tr
              key={product.id}
              className={`group hover:bg-neutral-50/80 transition-colors ${
                product.active === false ? 'opacity-65 bg-gray-50/50' : ''
              }`}
            >
              {/* Fixed Column 1: Código */}
              <td className="sticky left-0 z-10 bg-white group-hover:bg-neutral-50 px-3 py-2.5 border-b border-r border-gray-200 font-mono text-gray-600 font-medium w-16 min-w-[64px] max-w-[64px] transition-colors">
                {formatProductCode(product)}
              </td>

              {/* Fixed Column 2: Marca */}
              <td className="sticky left-16 z-10 bg-white group-hover:bg-neutral-50 px-3 py-2.5 border-b border-r border-gray-200 text-gray-700 font-medium w-20 min-w-[80px] max-w-[80px] transition-colors">
                {product.brand}
              </td>

              {/* Fixed Column 3: Modelo */}
              <td
                onClick={() => onEdit(product)}
                className="sticky left-36 z-10 bg-white group-hover:bg-neutral-50 px-3 py-2.5 border-b border-r-2 border-gray-300 font-bold text-gray-900 w-40 min-w-[160px] max-w-[160px] shadow-[4px_0_10px_-2px_rgba(0,0,0,0.08)] cursor-pointer transition-colors"
                title="Clique para editar as propriedades no popup"
              >
                <span className="hover:text-neutral-600 underline decoration-dotted decoration-gray-300 underline-offset-2 hover:decoration-gray-700 transition-colors">
                  {product.model}
                </span>
              </td>

              {/* Status Column */}
              <td className="px-2.5 py-2.5 border-b border-r border-gray-100 text-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleActive(product);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer select-none shadow-2xs ${
                    product.active !== false
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300/50'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200'
                  }`}
                  title={
                    product.active !== false
                      ? 'Clique para desativar este item do cálculo'
                      : 'Clique para ativar este item no cálculo'
                  }
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      product.active !== false ? 'bg-emerald-500' : 'bg-gray-400'
                    }`}
                  ></span>
                  <span>{product.active !== false ? 'Ativo' : 'Inativo'}</span>
                </button>
              </td>

              {/* Scrollable Columns */}
              <td className="px-3 py-2.5 border-b border-r border-gray-100 text-gray-600 max-w-[280px]">
                <span className="truncate block" title={product.description}>
                  {product.description || '-'}
                </span>
              </td>
              <td className="px-3 py-2.5 border-b border-r border-gray-100 text-gray-700 font-medium">
                <span className="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[11px]">
                  {product.category}
                </span>
              </td>
              <td className="px-3 py-2.5 border-b border-r border-gray-100 text-gray-700">
                <span className="font-semibold text-gray-900">{product.type}</span>
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center">
                {product.requiresDedicatedPS ? (
                  <span title="Requer Fonte Dedicada">
                    <Zap size={14} className="mx-auto text-amber-500 fill-amber-500" />
                  </span>
                ) : (
                  <span className="text-gray-300">-</span>
                )}
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center font-bold text-gray-800">
                {product.channels}
              </td>

              {/* Supplies */}
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-emerald-50/20">
                {product.suppliesLPower > 0 ? (
                  <span className="text-emerald-700 font-bold">{product.suppliesLPower}W</span>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-emerald-50/20">
                {product.suppliesNPower > 0 ? (
                  <span className="text-emerald-700 font-bold">{product.suppliesNPower}W</span>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-emerald-50/20">
                {product.suppliesAddress > 0 ? (
                  <span className="text-emerald-700 font-bold">{product.suppliesAddress}</span>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-emerald-50/20">
                {product.suppliesPNETPorts > 0 ? (
                  <span className="text-emerald-700 font-bold">{product.suppliesPNETPorts}</span>
                ) : (
                  '-'
                )}
              </td>

              {/* Consumes */}
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-amber-50/20">
                {product.consumesLPower > 0 ? (
                  <span className="text-amber-700 font-bold">{product.consumesLPower}W</span>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-amber-50/20">
                {product.consumesNPower > 0 ? (
                  <span className="text-amber-700 font-bold">{product.consumesNPower}W</span>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-amber-50/20">
                {product.consumesAddress > 0 ? (
                  <span className="text-amber-700 font-bold">{product.consumesAddress}</span>
                ) : (
                  '-'
                )}
              </td>
              <td className="px-2 py-2.5 border-b border-r border-gray-100 text-center text-gray-600 bg-amber-50/20">
                {product.consumesPNETPorts > 0 ? (
                  <span className="text-amber-700 font-bold">{product.consumesPNETPorts}</span>
                ) : (
                  '-'
                )}
              </td>

              {/* Actions */}
              <td className="px-3 py-2.5 border-b border-gray-100 text-center">
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    onClick={() => onEdit(product)}
                    className="p-1.5 text-gray-500 hover:text-neutral-900 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
                    title="Editar Propriedades no Popup"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => onRemove(product.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    title="Remover Produto"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td colSpan={17} className="px-6 py-12 text-center text-gray-400">
                <div className="flex flex-col items-center gap-2">
                  <Database size={32} className="opacity-25" />
                  <p className="text-sm">Nenhum produto encontrado com os filtros atuais.</p>
                  {hasSearchTerm && (
                    <button
                      onClick={onClearFilters}
                      className="text-xs text-neutral-900 underline font-medium cursor-pointer"
                    >
                      Limpar busca e filtros
                    </button>
                  )}
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
