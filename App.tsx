import React, { useState, useMemo, useCallback, lazy, Suspense } from 'react';
import { ProjectInputs, DeviceType, SpecificationResult, Product } from './types';
import { INITIAL_CATALOG, INITIAL_STATE, DEVICE_TO_MODEL } from './data/catalog';
import { generateSpecification } from './services/calculator';
import { ResultView } from './components/ResultView';
import { SpecifierView, CategoryAccordionId, CategorySummaryCounts } from './components/SpecifierView';
import { ClipboardList, Settings } from 'lucide-react';

const isDevAdminEnabled = __ADMIN_ENABLED__;
const BackofficeView = isDevAdminEnabled
  ? lazy(() => import('./components/BackofficeView').then((m) => ({ default: m.BackofficeView })))
  : null;

type ViewMode = 'integrator' | 'backoffice';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('integrator');
  const [catalog, setCatalog] = useState<Product[]>(() => 
    INITIAL_CATALOG.map(p => ({ ...p, active: p.active !== false }))
  );
  const [showReasoning, setShowReasoning] = useState<boolean>(isDevAdminEnabled);
  const [inputs, setInputs] = useState<ProjectInputs>(INITIAL_STATE);
  const [result, setResult] = useState<SpecificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [autoCollapse, setAutoCollapse] = useState<boolean>(true);
  const [expandedCategories, setExpandedCategories] = useState<CategoryAccordionId[]>(['lighting']);

  // O(1) catalog model lookup map for fast status and description resolution
  const catalogModelMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const prod of catalog) {
      map.set(prod.model, prod);
    }
    return map;
  }, [catalog]);

  const getCatalogDescription = useCallback((deviceType: DeviceType, fallback: string): string => {
    const model = DEVICE_TO_MODEL[deviceType];
    if (model) {
      const item = catalogModelMap.get(model);
      if (item?.description) return item.description;
    }
    return fallback;
  }, [catalogModelMap]);

  const isDeviceDisabled = useCallback((deviceType: DeviceType): boolean => {
    const model = DEVICE_TO_MODEL[deviceType];
    if (model) {
      const prod = catalogModelMap.get(model);
      if (prod && prod.active === false) {
        return true;
      }
    }
    return false;
  }, [catalogModelMap]);

  const handleToggleAutoCollapse = useCallback(() => {
    setAutoCollapse(prev => {
      const next = !prev;
      if (next) {
        // Transição desativado -> ativado: todos os containers são recolhidos, mantendo apenas o primeiro expandido
        setExpandedCategories(['lighting']);
      }
      return next;
    });
  }, []);

  const toggleCategory = useCallback((id: CategoryAccordionId) => {
    setExpandedCategories(prev => {
      if (autoCollapse) {
        // Ao ser ativado: mantendo apenas 1 aberto por vez (ao expandir 1, os outros são recolhidos)
        if (prev.includes(id)) {
          return [];
        }
        return [id];
      } else {
        // Quando desativado: gestão manual, múltiplos podem ser expandidos simultaneamente
        if (prev.includes(id)) {
          return prev.filter(c => c !== id);
        }
        return [...prev, id];
      }
    });
  }, [autoCollapse]);

  const handleAddProduct = (newProduct: Product) => {
    setCatalog(prev => [...prev, newProduct]);
  };

  const handleRemoveProduct = (id: number) => {
    const removedProduct = catalog.find(p => p.id === id);
    setCatalog(catalog.filter(p => p.id !== id));
    if (removedProduct) {
      const mappedDeviceTypes = (Object.keys(DEVICE_TO_MODEL) as DeviceType[]).filter(
        dt => DEVICE_TO_MODEL[dt] === removedProduct.model
      );
      if (mappedDeviceTypes.length > 0) {
        setInputs(prev => {
          const newCounts = { ...prev.counts };
          mappedDeviceTypes.forEach(dt => {
            newCounts[dt] = 0;
          });
          return { ...prev, counts: newCounts };
        });
      }
    }
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setCatalog(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    if (updatedProduct.active === false) {
      const mappedDeviceTypes = (Object.keys(DEVICE_TO_MODEL) as DeviceType[]).filter(
        dt => DEVICE_TO_MODEL[dt] === updatedProduct.model
      );
      if (mappedDeviceTypes.length > 0) {
        setInputs(prev => {
          const newCounts = { ...prev.counts };
          mappedDeviceTypes.forEach(dt => {
            newCounts[dt] = 0;
          });
          return { ...prev, counts: newCounts };
        });
      }
    }
  };

  const handleCountChange = useCallback((type: DeviceType, val: number) => {
    if (isDeviceDisabled(type)) return;
    setInputs(prev => ({
      ...prev,
      counts: { ...prev.counts, [type]: val }
    }));
  }, [isDeviceDisabled]);

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if ((inputs.counts[DeviceType.KEYPAD_FINNO_AIR] || 0) > 32) {
      setError("Um sistema pode ter no máximo 32 keypads Finno Air.");
      setLoading(false);
      return;
    }
    try {
      const spec = await generateSpecification(inputs, catalog);
      setResult(spec);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocorreu um erro desconhecido.");
    } finally {
      setLoading(false);
    }
  };

  const handleNewProject = () => {
    setInputs(INITIAL_STATE);
    setResult(null);
  };

  const handleClearAll = useCallback(() => {
    setInputs(prev => ({
      ...prev,
      counts: Object.keys(prev.counts).reduce((acc, key) => {
        acc[key as DeviceType] = 0;
        return acc;
      }, {} as Record<DeviceType, number>)
    }));
  }, []);

  // Memoized category counts and total devices
  const totalDevices = useMemo(() => {
    return Object.values(inputs.counts).reduce((a: number, b: number) => a + b, 0);
  }, [inputs.counts]);

  const counts: CategorySummaryCounts = useMemo(() => {
    const c = inputs.counts;
    const lightingCount = 
      (c[DeviceType.LIGHT_ONOFF] || 0) +
      (c[DeviceType.LIGHT_DIMMER] || 0) +
      (c[DeviceType.LIGHT_0_10V] || 0) +
      (c[DeviceType.LIGHT_PWM] || 0) +
      (c[DeviceType.LIGHT_DALI] || 0);

    const shadeCount = 
      (c[DeviceType.SHADE_WIRED] || 0) +
      (c[DeviceType.SHADE_WIRELESS] || 0);

    const climateCount = 
      (c[DeviceType.CLIMATE_IR] || 0) +
      (c[DeviceType.CLIMATE_VRV] || 0);

    const quanticaCount = 
      (c[DeviceType.KEYPAD_QUANTICA_K] || 0) +
      (c[DeviceType.KEYPAD_QUANTICA_P] || 0) +
      (c[DeviceType.KEYPAD_QUANTICA_THERMOPAD] || 0);

    const finnoCount = 
      (c[DeviceType.KEYPAD_FINNO_K] || 0) +
      (c[DeviceType.KEYPAD_FINNO_AIR] || 0) +
      (c[DeviceType.KEYPAD_FINNO_P] || 0);

    const bianniCount = c[DeviceType.KEYPAD_BIANNI_K] || 0;

    const ionCount = c[DeviceType.KEYPAD_ION] || 0;

    const keypadCount = quanticaCount + finnoCount + bianniCount + ionCount;

    const sensorCount = 
      (c[DeviceType.SENSOR_WIDELUX] || 0) +
      (c[DeviceType.SENSOR_XRAY] || 0) +
      (c[DeviceType.SENSOR_NANO] || 0);

    return {
      lightingCount,
      shadeCount,
      climateCount,
      quanticaCount,
      finnoCount,
      bianniCount,
      ionCount,
      keypadCount,
      sensorCount
    };
  }, [inputs.counts]);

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
          <Suspense fallback={<div className="py-12 text-center text-sm text-gray-500">Carregando Administração...</div>}>
            <BackofficeView 
              catalog={catalog} 
              onAddProduct={handleAddProduct} 
              onRemoveProduct={handleRemoveProduct}
              onUpdateProduct={handleUpdateProduct}
              showReasoning={showReasoning}
              onToggleReasoning={setShowReasoning}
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