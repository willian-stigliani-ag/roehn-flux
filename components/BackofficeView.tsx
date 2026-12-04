import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Database,
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { SystemRulesView, SYSTEM_RULES } from './SystemRulesView';
import { CatalogTable } from './backoffice/CatalogTable';
import { ProductModal } from './backoffice/ProductModal';
import {
  DEFAULT_NEW_PRODUCT,
  PRODUCT_CATEGORIES,
  getTypesForCategory,
} from './backoffice/catalogConfig';

interface BackofficeViewProps {
  catalog: Product[];
  onAddProduct: (product: Product) => void;
  onRemoveProduct: (id: number) => void;
  onUpdateProduct: (product: Product) => void;
  showReasoning: boolean;
  onToggleReasoning: (v: boolean) => void;
  saveError?: string | null;
}

export const BackofficeView: React.FC<BackofficeViewProps> = ({
  catalog,
  onAddProduct,
  onRemoveProduct,
  onUpdateProduct,
  showReasoning,
  onToggleReasoning,
  saveError,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<
    'all' | 'active' | 'inactive'
  >('all');
  const [activeTab, setActiveTab] = useState<'catalog' | 'rules'>('catalog');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [modalForm, setModalForm] = useState<Product>(DEFAULT_NEW_PRODUCT);
  const [modalError, setModalError] = useState<string | null>(null);

  const handleOpenCreate = () => {
    const nextId = catalog.length > 0 ? Math.max(...catalog.map((p) => p.id)) + 1 : 1001;
    setModalForm({
      ...DEFAULT_NEW_PRODUCT,
      id: nextId,
      code: '0000',
    });
    setModalMode('create');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setModalForm({
      ...product,
      code:
        product.code !== undefined
          ? product.code
          : product.id === 0
            ? '0000'
            : String(product.id),
    });
    setModalMode('edit');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalError(null);
  };

  const handleModalInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if ((e.target as HTMLInputElement).type === 'checkbox') {
      setModalForm((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
      return;
    }

    if (name === 'category') {
      const newCategory = value as ProductCategory;
      const availableTypes = getTypesForCategory(newCategory);
      setModalForm((prev) => ({
        ...prev,
        category: newCategory,
        type: availableTypes[0] || '',
      }));
      return;
    }

    const isFloat = name.includes('Power');
    const isInt =
      name === 'id' ||
      name === 'channels' ||
      name.includes('Address') ||
      name.includes('Ports');

    let parsedValue: string | number = value;
    if (isFloat) parsedValue = parseFloat(value) || 0;
    else if (isInt) parsedValue = parseInt(value, 10) || 0;

    setModalForm((prev) => ({ ...prev, [name]: parsedValue }));
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalForm.model.trim()) {
      setModalError('O modelo é obrigatório.');
      return;
    }

    const normalizedCode =
      modalForm.code !== undefined && String(modalForm.code).trim() !== ''
        ? String(modalForm.code).trim()
        : '0000';

    if (modalMode === 'create') {
      const payload: Product = {
        ...modalForm,
        code: normalizedCode,
      };
      if (catalog.some((p) => p.id === payload.id)) {
        payload.id = Math.max(...catalog.map((p) => p.id)) + 1;
      }
      onAddProduct(payload);
    } else {
      onUpdateProduct({
        ...modalForm,
        code: normalizedCode,
      });
    }

    setIsModalOpen(false);
    setModalError(null);
  };

  const filteredCatalog = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return catalog.filter((product) => {
      const matchesSearch =
        product.model.toLowerCase().includes(term) ||
        product.type.toLowerCase().includes(term) ||
        (product.description || '').toLowerCase().includes(term) ||
        product.id.toString().includes(searchTerm);

      const matchesCategory =
        selectedCategoryFilter === 'all' || product.category === selectedCategoryFilter;

      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'active' && product.active !== false) ||
        (selectedStatusFilter === 'inactive' && product.active === false);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [catalog, searchTerm, selectedCategoryFilter, selectedStatusFilter]);

  const activeCount = useMemo(
    () => catalog.filter((p) => p.active !== false).length,
    [catalog]
  );

  return (
    <div className="space-y-4 animate-fade-in pb-8">
      {/* Sub-Navigation Tabs within Backoffice */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'catalog'
              ? 'bg-neutral-900 text-white shadow-2xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 shadow-2xs'
          }`}
        >
          <Database size={16} />
          <span>Produtos do Catálogo</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              activeTab === 'catalog' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {catalog.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'rules'
              ? 'bg-neutral-900 text-white shadow-2xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 shadow-2xs'
          }`}
        >
          <BookOpen size={16} />
          <span>Regras da Proposta</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              activeTab === 'rules' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {SYSTEM_RULES.length}
          </span>
        </button>
      </div>

      {saveError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {activeTab === 'rules' ? (
        <SystemRulesView />
      ) : (
        <div className="bg-white p-3 sm:p-4 rounded-xl shadow-xs border border-gray-200 space-y-4">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-neutral-900 text-white rounded-lg shadow-2xs">
                <Database size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">
                  Gerenciamento de Produtos (Catálogo)
                </h2>
                <p className="text-xs text-gray-500">
                  Configure as propriedades técnicas, modelos e capacidades de hardware.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                onClick={() => onToggleReasoning(!showReasoning)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
                  showReasoning
                    ? 'bg-neutral-900 border-neutral-900 text-white shadow-2xs'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {showReasoning ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                <span>Raciocínio Técnico na BOM</span>
              </button>

              <button
                onClick={handleOpenCreate}
                className="bg-[#746554] hover:bg-[#635647] active:scale-98 text-white font-semibold py-2 px-4 rounded-lg shadow-sm text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus size={16} /> Novo Produto
              </button>
            </div>
          </div>

          {/* Filters and Search Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Buscar por modelo, tipo, descrição..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:bg-white focus:ring-1 focus:ring-neutral-400 focus:border-neutral-400 outline-none transition-all"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
              <span className="text-xs text-gray-400 font-medium">Filtrar:</span>
              <select
                value={selectedStatusFilter}
                onChange={(e) =>
                  setSelectedStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
                }
                className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-700 outline-none focus:bg-white focus:border-neutral-400 font-medium"
              >
                <option value="all">Status: Todos ({catalog.length})</option>
                <option value="active">Apenas Ativos ({activeCount})</option>
                <option value="inactive">
                  Apenas Inativos ({catalog.length - activeCount})
                </option>
              </select>

              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-700 outline-none focus:bg-white focus:border-neutral-400"
              >
                <option value="all">Todas as Categorias ({catalog.length})</option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} ({catalog.filter((p) => p.category === cat).length})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <CatalogTable
            products={filteredCatalog}
            hasSearchTerm={Boolean(searchTerm)}
            onEdit={handleOpenEdit}
            onRemove={onRemoveProduct}
            onToggleActive={(product) =>
              onUpdateProduct({ ...product, active: product.active === false })
            }
            onClearFilters={() => {
              setSearchTerm('');
              setSelectedCategoryFilter('all');
            }}
          />

          {/* Footer info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-400 pt-1 gap-2">
            <div>
              Exibindo{' '}
              <span className="font-semibold text-gray-700">{filteredCatalog.length}</span> de{' '}
              <span className="font-semibold text-gray-700">{catalog.length}</span> produtos
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span>
                Colunas ID, Marca e Modelo fixas na rolagem horizontal. Rolagem vertical fluida
                pela página inteira.
              </span>
            </div>
          </div>
        </div>
      )}

      <ProductModal
        isOpen={isModalOpen}
        mode={modalMode}
        form={modalForm}
        error={modalError}
        onClose={handleCloseModal}
        onChange={handleModalInputChange}
        onSubmit={handleSaveModal}
      />
    </div>
  );
};
