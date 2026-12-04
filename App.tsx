import React, { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { ClipboardList, Settings } from 'lucide-react';
import { ResultView } from './components/ResultView';
import { CategoryAccordionId, SpecifierView } from './components/SpecifierView';
import { INITIAL_STATE } from './data/catalog';
import {
  MAX_FINNO_AIR,
  calculateCategorySummaryCounts,
  createZeroedCounts,
} from './domain/devices';
import { useCatalog } from './hooks/useCatalog';
import { generateSpecification } from './services/calculator';
import { DeviceType, ProjectInputs, SpecificationResult } from './types';

const isDevAdminEnabled = __ADMIN_ENABLED__;
const BackofficeView = isDevAdminEnabled
  ? lazy(() => import('./components/BackofficeView').then((m) => ({ default: m.BackofficeView })))
  : null;

type ViewMode = 'integrator' | 'backoffice';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('integrator');
  const [showReasoning, setShowReasoning] = useState<boolean>(isDevAdminEnabled);
  const [inputs, setInputs] = useState<ProjectInputs>(INITIAL_STATE);
  const [result, setResult] = useState<SpecificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [autoCollapse, setAutoCollapse] = useState<boolean>(true);
  const [expandedCategories, setExpandedCategories] = useState<CategoryAccordionId[]>(['lighting']);

  const handleResetDeviceCounts = useCallback((deviceTypes: DeviceType[]) => {
    setInputs((prev) => {
      const nextCounts = { ...prev.counts };
      for (const dt of deviceTypes) {
        nextCounts[dt] = 0;
      }
      return { ...prev, counts: nextCounts };
    });
  }, []);

  const {
    catalog,
    catalogSaveError,
    getCatalogDescription,
    isDeviceDisabled,
    handleAddProduct,
    handleRemoveProduct,
    handleUpdateProduct,
  } = useCatalog({
    isDevAdminEnabled,
    onModelDeactivatedOrRemoved: handleResetDeviceCounts,
  });

  const handleToggleAutoCollapse = useCallback(() => {
    setAutoCollapse((prev) => {
      const next = !prev;
      if (next) {
        // Transição desativado -> ativado: todos os containers são recolhidos, mantendo apenas o primeiro expandido
        setExpandedCategories(['lighting']);
      }
      return next;
    });
  }, []);

  const toggleCategory = useCallback(
    (id: CategoryAccordionId) => {
      setExpandedCategories((prev) => {
        if (autoCollapse) {
          // Ao ser ativado: mantendo apenas 1 aberto por vez (ao expandir 1, os outros são recolhidos)
          return prev.includes(id) ? [] : [id];
        }
        // Quando desativado: gestão manual, múltiplos podem ser expandidos simultaneamente
        return prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id];
      });
    },
    [autoCollapse]
  );

  const handleCountChange = useCallback(
    (type: DeviceType, val: number) => {
      if (isDeviceDisabled(type)) return;
      setInputs((prev) => ({
        ...prev,
        counts: { ...prev.counts, [type]: val },
      }));
    },
    [isDeviceDisabled]
  );

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if ((inputs.counts[DeviceType.KEYPAD_FINNO_AIR] || 0) > MAX_FINNO_AIR) {
      setError(`Um sistema pode ter no máximo ${MAX_FINNO_AIR} keypads Finno Air.`);
      setLoading(false);
      return;
    }
    try {
      const spec = await generateSpecification(inputs, catalog);
      setResult(spec);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
    } finally {
      setLoading(false);
    }
  };

  const handleNewProject = useCallback(() => {
    setInputs(INITIAL_STATE);
    setResult(null);
  }, []);

  const handleClearAll = useCallback(() => {
    setInputs((prev) => ({
      ...prev,
      counts: createZeroedCounts(prev.counts),
    }));
  }, []);

  const totalDevices = useMemo(
    () => Object.values(inputs.counts).reduce((a: number, b: number) => a + b, 0),
    [inputs.counts]
  );

  const counts = useMemo(
    () => calculateCategorySummaryCounts(inputs.counts),
    [inputs.counts]
  );

  return (
    <div className="min-h-screen pb-12 bg-gray-50">
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-40 shadow-xs print:hidden">
        <div className="mx-auto px-2 sm:px-4 h-16 flex items-center justify-between transition-all max-w-[98%] 2xl:max-w-[1920px]">
          <div className="flex items-center gap-2.5">
            <img
              src="./icon.svg"
              alt="ROEHN Flux"
              className="w-9 h-9 rounded-lg shadow-2xs shrink-0 select-none object-contain"
            />
            <h1 className="font-bold text-xl text-gray-800 tracking-tight">
              ROEHN Flux
            </h1>
          </div>

          {isDevAdminEnabled && (
            <nav className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-lg border border-gray-200/60">
              <button
                onClick={() => setView('integrator')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${
                  view === 'integrator'
                    ? 'bg-white text-[#746554] font-semibold shadow-2xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <ClipboardList size={16} />
                Especificador
              </button>
              <button
                onClick={() => setView('backoffice')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${
                  view === 'backoffice'
                    ? 'bg-white text-[#746554] font-semibold shadow-2xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <Settings size={16} />
                Administração
              </button>
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto px-2 sm:px-4 py-4 transition-all max-w-[98%] 2xl:max-w-[1920px]">
        {isDevAdminEnabled && BackofficeView && view === 'backoffice' ? (
          <Suspense
            fallback={
              <div className="py-12 text-center text-sm text-gray-500">
                Carregando Administração...
              </div>
            }
          >
            <BackofficeView
              catalog={catalog}
              onAddProduct={handleAddProduct}
              onRemoveProduct={handleRemoveProduct}
              onUpdateProduct={handleUpdateProduct}
              showReasoning={showReasoning}
              onToggleReasoning={setShowReasoning}
              saveError={catalogSaveError}
            />
          </Suspense>
        ) : (
          <>
            {result ? (
              <ResultView
                data={result}
                projectName={inputs.projectName}
                integratorName={inputs.integratorName}
                onReset={() => setResult(null)}
                onNewProject={handleNewProject}
                showReasoning={showReasoning}
              />
            ) : (
              <SpecifierView
                inputs={inputs}
                loading={loading}
                error={error}
                totalDevices={totalDevices}
                counts={counts}
                autoCollapse={autoCollapse}
                expandedCategories={expandedCategories}
                onToggleAutoCollapse={handleToggleAutoCollapse}
                onToggleCategory={toggleCategory}
                onCountChange={handleCountChange}
                onTextChange={handleTextChange}
                onClearAll={handleClearAll}
                onSubmit={handleSubmit}
                isDeviceDisabled={isDeviceDisabled}
                getCatalogDescription={getCatalogDescription}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;