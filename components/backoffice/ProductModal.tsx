import React from 'react';
import { AlertCircle, Pencil, Plus, Save, X, Zap } from 'lucide-react';
import { Product, ProductCategory } from '../../types';
import { PRODUCT_CATEGORIES, getTypesForCategory } from './catalogConfig';

interface ProductModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  form: Product;
  error: string | null;
  onClose: () => void;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  mode,
  form,
  error,
  onClose,
  onChange,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fade-in">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-neutral-900 text-white rounded-lg shadow-2xs">
              {mode === 'create' ? <Plus size={18} /> : <Pencil size={18} />}
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900 leading-tight">
                {mode === 'create'
                  ? 'Novo Produto no Catálogo'
                  : `Editar Produto: ${form.model || form.id}`}
              </h3>
              <p className="text-xs text-gray-500 leading-tight mt-0.5">
                {mode === 'create'
                  ? 'Preencha as propriedades técnicas e de consumo do novo dispositivo.'
                  : 'Altere as especificações técnicas e de barramento deste dispositivo.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={onSubmit} className="overflow-y-auto p-5 space-y-5 flex-1">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg border border-red-200 text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Seção 1: Identificação Básica */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Identificação do Produto
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Código (ERP)
                </label>
                <input
                  type="text"
                  name="code"
                  placeholder="ex: 0000, 7988"
                  value={form.code !== undefined ? form.code : form.id}
                  onChange={onChange}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-mono font-bold text-gray-900 focus:ring-1 focus:ring-neutral-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Marca</label>
                <input
                  type="text"
                  name="brand"
                  value={form.brand}
                  onChange={onChange}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-900 focus:bg-white focus:ring-1 focus:ring-neutral-400 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Modelo</label>
                <input
                  type="text"
                  name="model"
                  placeholder="ex: RFN-K, RDP-DIM8"
                  value={form.model}
                  onChange={onChange}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-900 focus:ring-1 focus:ring-neutral-400 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Descrição</label>
              <input
                type="text"
                name="description"
                placeholder="Descrição detalhada do produto e aplicação"
                value={form.description || ''}
                onChange={onChange}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs text-gray-900 focus:ring-1 focus:ring-neutral-400 outline-none"
              />
            </div>
          </div>

          {/* Seção 2: Classificação e Tipo */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Classificação e Características
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Categoria</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={onChange}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-900 focus:bg-white focus:ring-1 focus:ring-neutral-400 outline-none"
                >
                  {PRODUCT_CATEGORIES.map((c: ProductCategory) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tipo</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={onChange}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-900 focus:bg-white focus:ring-1 focus:ring-neutral-400 outline-none"
                >
                  {getTypesForCategory(form.category).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Canais (Capacidade)
                </label>
                <input
                  type="number"
                  min="0"
                  name="channels"
                  value={form.channels}
                  onChange={onChange}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-900 focus:ring-1 focus:ring-neutral-400 outline-none"
                />
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="requiresDedicatedPS"
                  checked={!!form.requiresDedicatedPS}
                  onChange={onChange}
                  className="w-4 h-4 rounded border-gray-300 text-neutral-900 focus:ring-neutral-500 cursor-pointer"
                />
                <span className="text-xs font-semibold text-gray-800 flex items-center gap-1.5">
                  <Zap size={14} className="text-amber-500 fill-amber-500" />
                  Requer Fonte de Alimentação Dedicada (Exclusiva)
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer select-none p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors">
                <input
                  type="checkbox"
                  name="active"
                  checked={form.active !== false}
                  onChange={onChange}
                  className="w-4 h-4 mt-0.5 rounded border-gray-300 text-neutral-900 focus:ring-neutral-500 cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-gray-900 flex items-center gap-2">
                    Produto Ativo no Catálogo
                    {form.active !== false ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                        Ativo
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-200 text-gray-600">
                        Inativo
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-gray-500 block mt-0.5">
                    Quando desmarcado (Inativo), o algoritmo de cálculo desconsidera este modelo e
                    não o seleciona para a BOM.
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Seção 3: Capacidades Fornecidas e Consumidas */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Parâmetros de Barramento / Rede
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Fornecimento (Supplies) */}
              <div className="bg-emerald-50/40 rounded-xl p-3.5 border border-emerald-200/60 space-y-3">
                <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Fornece (Capacidade)
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-emerald-900 mb-1">
                      LPower (W)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="suppliesLPower"
                      value={form.suppliesLPower}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-md text-xs font-bold text-emerald-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-emerald-900 mb-1">
                      NPower (W)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="suppliesNPower"
                      value={form.suppliesNPower}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-md text-xs font-bold text-emerald-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-emerald-900 mb-1">
                      Endereços RNET
                    </label>
                    <input
                      type="number"
                      name="suppliesAddress"
                      value={form.suppliesAddress}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-md text-xs font-bold text-emerald-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-emerald-900 mb-1">
                      Portas PNET
                    </label>
                    <input
                      type="number"
                      name="suppliesPNETPorts"
                      value={form.suppliesPNETPorts}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-md text-xs font-bold text-emerald-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Consumo (Consumes) */}
              <div className="bg-amber-50/40 rounded-xl p-3.5 border border-amber-200/60 space-y-3">
                <div className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  Consome (Demanda)
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-amber-900 mb-1">
                      LPower (W)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="consumesLPower"
                      value={form.consumesLPower}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-md text-xs font-bold text-amber-900 outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-amber-900 mb-1">
                      NPower (W)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="consumesNPower"
                      value={form.consumesNPower}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-md text-xs font-bold text-amber-900 outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-amber-900 mb-1">
                      Endereços RNET
                    </label>
                    <input
                      type="number"
                      name="consumesAddress"
                      value={form.consumesAddress}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-md text-xs font-bold text-amber-900 outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-amber-900 mb-1">
                      Portas PNET
                    </label>
                    <input
                      type="number"
                      name="consumesPNETPorts"
                      value={form.consumesPNETPorts}
                      onChange={onChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-md text-xs font-bold text-amber-900 outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#746554] hover:bg-[#635647] active:scale-98 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} />
              {mode === 'create' ? 'Adicionar Produto' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
