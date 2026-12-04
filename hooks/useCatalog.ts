import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEVICE_TO_MODEL, INITIAL_CATALOG } from '../data/catalog';
import { DeviceType, Product } from '../types';

const normalizeCatalog = (items: Product[]): Product[] =>
  items.map((p) => ({ ...p, active: p.active !== false }));

export function getMappedDeviceTypesForModel(model: string): DeviceType[] {
  return (Object.keys(DEVICE_TO_MODEL) as DeviceType[]).filter(
    (dt) => DEVICE_TO_MODEL[dt] === model
  );
}

interface UseCatalogOptions {
  isDevAdminEnabled: boolean;
  onModelDeactivatedOrRemoved?: (deviceTypes: DeviceType[]) => void;
}

export function useCatalog({
  isDevAdminEnabled,
  onModelDeactivatedOrRemoved,
}: UseCatalogOptions) {
  const [catalog, setCatalog] = useState<Product[]>(() => normalizeCatalog(INITIAL_CATALOG));
  const [catalogSaveError, setCatalogSaveError] = useState<string | null>(null);
  const catalogRef = useRef<Product[]>(catalog);
  const persistQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    catalogRef.current = catalog;
  }, [catalog]);

  useEffect(() => {
    if (!isDevAdminEnabled) return;
    let active = true;
    fetch('/__admin/catalog')
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as Product[];
      })
      .then((data) => {
        if (active && Array.isArray(data)) {
          const normalized = normalizeCatalog(data);
          catalogRef.current = normalized;
          setCatalog(normalized);
        }
      })
      .catch(() => {
        // Fallback silently to bundled INITIAL_CATALOG if dev endpoint is unavailable
      });
    return () => {
      active = false;
    };
  }, [isDevAdminEnabled]);

  const persistCatalog = useCallback(
    (nextCatalog: Product[]) => {
      if (!isDevAdminEnabled) return;
      persistQueueRef.current = persistQueueRef.current.then(async () => {
        try {
          setCatalogSaveError(null);
          const res = await fetch('/__admin/catalog', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextCatalog),
          });
          if (!res.ok) {
            const payload = await res.json().catch(() => ({}));
            setCatalogSaveError(
              payload?.error || 'Não foi possível salvar as alterações em data/catalog.json.'
            );
          }
        } catch {
          setCatalogSaveError('Erro de conexão ao salvar alterações em data/catalog.json.');
        }
      });
    },
    [isDevAdminEnabled]
  );

  const catalogModelMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const prod of catalog) {
      map.set(prod.model, prod);
    }
    return map;
  }, [catalog]);

  const getCatalogDescription = useCallback(
    (deviceType: DeviceType, fallback: string): string => {
      const model = DEVICE_TO_MODEL[deviceType];
      if (model) {
        const item = catalogModelMap.get(model);
        if (item?.description) return item.description;
      }
      return fallback;
    },
    [catalogModelMap]
  );

  const isDeviceDisabled = useCallback(
    (deviceType: DeviceType): boolean => {
      const model = DEVICE_TO_MODEL[deviceType];
      if (model) {
        const prod = catalogModelMap.get(model);
        if (prod && prod.active === false) {
          return true;
        }
      }
      return false;
    },
    [catalogModelMap]
  );

  const handleAddProduct = useCallback(
    (newProduct: Product) => {
      const nextCatalog = [...catalogRef.current, newProduct];
      catalogRef.current = nextCatalog;
      setCatalog(nextCatalog);
      persistCatalog(nextCatalog);
    },
    [persistCatalog]
  );

  const handleRemoveProduct = useCallback(
    (id: number) => {
      const current = catalogRef.current;
      const removedProduct = current.find((p) => p.id === id);
      const nextCatalog = current.filter((p) => p.id !== id);
      catalogRef.current = nextCatalog;
      setCatalog(nextCatalog);
      persistCatalog(nextCatalog);

      if (removedProduct && onModelDeactivatedOrRemoved) {
        const mappedDeviceTypes = getMappedDeviceTypesForModel(removedProduct.model);
        if (mappedDeviceTypes.length > 0) {
          onModelDeactivatedOrRemoved(mappedDeviceTypes);
        }
      }
    },
    [persistCatalog, onModelDeactivatedOrRemoved]
  );

  const handleUpdateProduct = useCallback(
    (updatedProduct: Product) => {
      const nextCatalog = catalogRef.current.map((p) =>
        p.id === updatedProduct.id ? updatedProduct : p
      );
      catalogRef.current = nextCatalog;
      setCatalog(nextCatalog);
      persistCatalog(nextCatalog);

      if (updatedProduct.active === false && onModelDeactivatedOrRemoved) {
        const mappedDeviceTypes = getMappedDeviceTypesForModel(updatedProduct.model);
        if (mappedDeviceTypes.length > 0) {
          onModelDeactivatedOrRemoved(mappedDeviceTypes);
        }
      }
    },
    [persistCatalog, onModelDeactivatedOrRemoved]
  );

  return {
    catalog,
    catalogSaveError,
    getCatalogDescription,
    isDeviceDisabled,
    handleAddProduct,
    handleRemoveProduct,
    handleUpdateProduct,
  };
}
