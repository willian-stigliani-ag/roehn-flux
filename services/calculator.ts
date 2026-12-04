import {
  DEFAULT_PROCESSOR_ADDRESS_CAP,
  FINNO_AIR_PER_ANTENNA,
  MAX_FINNO_AIR,
  MAX_RNET_ADDRESSES,
  calculateCategorySummaryCounts,
  formatProductCode,
  toCalculatorCategoryCounts,
} from '../domain/devices';
import { BomItem, DeviceType, Product, ProjectInputs, SpecificationResult } from '../types';

interface InferenceGroup {
  id: string;
  types: DeviceType[];
  targetCategory: Product['category'];
  typeKeywords: string[];
  bomCategory: BomItem['category'];
}

interface BomStats {
  consumedL: number;
  suppliedL: number;
  consumedN: number;
  suppliedN: number;
  consumedAddr: number;
  suppliedAddr: number;
  consumedPNET: number;
  suppliedPNET: number;
}

const INF_GROUPS: InferenceGroup[] = [
  // Lighting
  {
    id: 'DIMMER_GROUP',
    types: [DeviceType.LIGHT_DIMMER],
    targetCategory: 'Lighting Control',
    typeKeywords: ['Dimmer', 'Dimer'],
    bomCategory: 'Lighting',
  },
  {
    id: 'RELAY_GROUP',
    types: [DeviceType.LIGHT_ONOFF],
    targetCategory: 'Lighting Control',
    typeKeywords: ['Relay', 'RL', 'On/Off', 'Relé', 'Rele'],
    bomCategory: 'Lighting',
  },
  {
    id: 'PWM_GROUP',
    types: [DeviceType.LIGHT_PWM],
    targetCategory: 'Lighting Control',
    typeKeywords: ['PWM', 'LED', 'RGB'],
    bomCategory: 'Lighting',
  },
  {
    id: 'DALI_GROUP',
    types: [DeviceType.LIGHT_DALI],
    targetCategory: 'Lighting Control',
    typeKeywords: ['DALI', 'DL'],
    bomCategory: 'Lighting',
  },
  {
    id: '0_10V_GROUP',
    types: [DeviceType.LIGHT_0_10V],
    targetCategory: 'Lighting Control',
    typeKeywords: ['0-10V', '0-10', 'ZT4', 'ZT'],
    bomCategory: 'Lighting',
  },
  // Shading
  {
    id: 'SHADE_WIRED_GROUP',
    types: [DeviceType.SHADE_WIRED],
    targetCategory: 'Shades Control',
    typeKeywords: ['Wired', 'LX', 'Cabeada', 'Motor'],
    bomCategory: 'Shading',
  },
  {
    id: 'SHADE_WIRELESS_GROUP',
    types: [DeviceType.SHADE_WIRELESS],
    targetCategory: 'Shades Control',
    typeKeywords: ['Wireless', 'GTW', 'Sem Fio'],
    bomCategory: 'Shading',
  },
  // Climate
  {
    id: 'HVAC_IR_GROUP',
    types: [DeviceType.CLIMATE_IR],
    targetCategory: 'HVAC Control',
    typeKeywords: ['IR', 'Infrared', 'Emitter', 'SA1', 'Infravermelho'],
    bomCategory: 'Climate',
  },
  {
    id: 'HVAC_CENTRAL_GROUP',
    types: [DeviceType.CLIMATE_VRV],
    targetCategory: 'HVAC Control',
    typeKeywords: ['VRV', 'VRF', 'Gateway', 'Thermostat', 'DK'],
    bomCategory: 'Climate',
  },
  // Keypads
  {
    id: 'KEYPAD_QK_GROUP',
    types: [DeviceType.KEYPAD_QUANTICA_K],
    targetCategory: 'Keypad',
    typeKeywords: ['Quantica K', 'Quantica Keypad', 'RQR-K'],
    bomCategory: 'User Interface',
  },
  {
    id: 'KEYPAD_QP_GROUP',
    types: [DeviceType.KEYPAD_QUANTICA_P],
    targetCategory: 'Keypad',
    typeKeywords: ['Quantica P', 'Quantica Pulsador', 'RQR-P'],
    bomCategory: 'User Interface',
  },
  {
    id: 'KEYPAD_QT_GROUP',
    types: [DeviceType.KEYPAD_QUANTICA_THERMOPAD],
    targetCategory: 'Keypad',
    typeKeywords: ['Quantica Thermopad', 'Thermopad', 'RQR-TP', 'RQR-T2', 'RQR-T'],
    bomCategory: 'User Interface',
  },
  {
    id: 'KEYPAD_FINNO_K_GROUP',
    types: [DeviceType.KEYPAD_FINNO_K],
    targetCategory: 'Keypad',
    typeKeywords: ['Finno Keypad', 'RFN-K', 'RFK'],
    bomCategory: 'User Interface',
  },
  {
    id: 'KEYPAD_FINNO_AIR_GROUP',
    types: [DeviceType.KEYPAD_FINNO_AIR],
    targetCategory: 'Keypad',
    typeKeywords: ['Finno Air', 'RFN-AIR', 'RFA', 'RFN-A'],
    bomCategory: 'User Interface',
  },
  {
    id: 'KEYPAD_FINNO_P_GROUP',
    types: [DeviceType.KEYPAD_FINNO_P],
    targetCategory: 'Keypad',
    typeKeywords: ['Finno Pulsador', 'RFN-P', 'RFP'],
    bomCategory: 'User Interface',
  },
  {
    id: 'KEYPAD_BIANNI_K_GROUP',
    types: [DeviceType.KEYPAD_BIANNI_K],
    targetCategory: 'Keypad',
    typeKeywords: ['Bianni Keypad', 'RBN-K', 'RBX'],
    bomCategory: 'User Interface',
  },
  {
    id: 'KEYPAD_ION_GROUP',
    types: [DeviceType.KEYPAD_ION],
    targetCategory: 'Keypad',
    typeKeywords: ['ION Keypad', 'ION', 'RIS-K', 'RIS'],
    bomCategory: 'User Interface',
  },
  // Sensors
  {
    id: 'SENSOR_WIDELUX_GROUP',
    types: [DeviceType.SENSOR_WIDELUX],
    targetCategory: 'Sensor',
    typeKeywords: ['Widelux'],
    bomCategory: 'Sensors',
  },
  {
    id: 'SENSOR_XRAY_GROUP',
    types: [DeviceType.SENSOR_XRAY],
    targetCategory: 'Sensor',
    typeKeywords: ['X-Ray'],
    bomCategory: 'Sensors',
  },
  {
    id: 'SENSOR_NANO_GROUP',
    types: [DeviceType.SENSOR_NANO],
    targetCategory: 'Sensor',
    typeKeywords: ['Nano'],
    bomCategory: 'Sensors',
  },
];

const isProcessorProduct = (p: Product): boolean =>
  p.type === 'Processor' || p.type === 'Processador';

const isRelayType = (type: string): boolean => {
  const lower = type.toLowerCase();
  return (
    lower.includes('relay') ||
    lower.includes('on/off') ||
    lower.includes('relé') ||
    lower.includes('rele')
  );
};

const isDimmerType = (type: string): boolean => {
  const lower = type.toLowerCase();
  return lower.includes('dimmer') || lower.includes('dimer');
};

const isWiredShadeType = (type: string): boolean => {
  const lower = type.toLowerCase();
  return (
    lower.includes('wired') ||
    lower.includes('shade') ||
    lower.includes('cabeada') ||
    lower.includes('persiana')
  );
};

function buildCatalogModelMap(catalog: Product[]): Map<string, Product> {
  const map = new Map<string, Product>();
  for (const product of catalog) {
    if (!map.has(product.model)) {
      map.set(product.model, product);
    }
  }
  return map;
}

function getOptimizedBom(
  targetAmount: number,
  candidates: Product[],
  getCapacity: (p: Product) => number
): Map<Product, number> {
  const productsByCap = new Map<number, Product>();
  for (const product of candidates) {
    const cap = getCapacity(product);
    if (cap > 0 && !productsByCap.has(cap)) {
      productsByCap.set(cap, product);
    }
  }

  const capacities = Array.from(productsByCap.keys()).sort((a, b) => b - a);
  const result = new Map<Product, number>();
  if (capacities.length === 0 || targetAmount <= 0) return result;

  const maxCap = capacities[0];
  const maxProduct = productsByCap.get(maxCap)!;

  const bulkQty = Math.floor(targetAmount / maxCap);
  let remainder = targetAmount - bulkQty * maxCap;
  if (remainder < 0.001) remainder = 0;

  if (bulkQty > 0) {
    result.set(maxProduct, bulkQty);
  }

  if (remainder > 0) {
    const bestFitCap = capacities
      .filter((cap) => cap >= remainder - 0.001)
      .sort((a, b) => a - b)[0];

    const selected = bestFitCap !== undefined ? productsByCap.get(bestFitCap)! : maxProduct;
    result.set(selected, (result.get(selected) || 0) + 1);
  }

  return result;
}

function calculateBomStats(items: BomItem[], catalogByModel: Map<string, Product>): BomStats {
  const totals: BomStats = {
    consumedL: 0,
    suppliedL: 0,
    consumedN: 0,
    suppliedN: 0,
    consumedAddr: 0,
    suppliedAddr: 0,
    consumedPNET: 0,
    suppliedPNET: 0,
  };

  for (const item of items) {
    const p = catalogByModel.get(item.sku);
    if (!p) continue;

    totals.consumedL += p.consumesLPower * item.quantity;
    totals.consumedN += p.consumesNPower * item.quantity;
    totals.consumedAddr += p.consumesAddress * item.quantity;
    totals.consumedPNET += p.consumesPNETPorts * item.quantity;

    totals.suppliedL += p.suppliesLPower * item.quantity;
    totals.suppliedN += p.suppliesNPower * item.quantity;
    totals.suppliedAddr += p.suppliesAddress * item.quantity;
    totals.suppliedPNET += p.suppliesPNETPorts * item.quantity;
  }

  return totals;
}

function allocateInitialModules(
  activeCounts: Record<DeviceType, number>,
  activeCatalog: Product[]
): BomItem[] {
  const items: BomItem[] = [];

  // Regra 1: Processadora obrigatória
  const processor = activeCatalog.find(isProcessorProduct);
  if (processor) {
    items.push({
      sku: processor.model,
      name: `${processor.brand} ${processor.type}`,
      description: processor.description || 'Processador Central do Sistema',
      quantity: 1,
      category: 'Controller',
    });
  }

  // Regra 2: Módulos funcionais por grupo (Best-Fit)
  for (const group of INF_GROUPS) {
    const totalLoad = group.types.reduce((sum, type) => sum + (activeCounts[type] || 0), 0);
    if (totalLoad <= 0) continue;

    const candidates = activeCatalog.filter(
      (p) =>
        p.category === group.targetCategory &&
        group.typeKeywords.some(
          (k) =>
            p.type.toLowerCase().includes(k.toLowerCase()) ||
            p.model.toLowerCase().includes(k.toLowerCase())
        )
    );

    if (candidates.length === 0) {
      items.push({
        sku: 'MISSING-PRODUCT',
        name: `Incompatível: ${group.id}`,
        description: `Nenhum produto do catálogo encontrado para controlar ${totalLoad} dispositivos.`,
        quantity: 0,
        category: 'Accessory',
        reasoning: `Erro: Faltam produtos de ${group.targetCategory}.`,
      });
      continue;
    }

    const optimization = getOptimizedBom(totalLoad, candidates, (p) => p.channels);
    optimization.forEach((qty, product) => {
      items.push({
        sku: product.model,
        name: `${product.brand} ${product.type}`,
        description: product.description || `${product.category} (${product.channels} Canais)`,
        quantity: qty,
        category: group.bomCategory,
      });
    });
  }

  // Regra 3: Keypads Finno Air & Antenas Receptoras
  const finnoAirCount = activeCounts[DeviceType.KEYPAD_FINNO_AIR] || 0;
  if (finnoAirCount > 0) {
    if (finnoAirCount > MAX_FINNO_AIR) {
      items.push({
        sku: 'ERROR-FINNO-AIR-LIMIT',
        name: 'ERRO CRÍTICO: Limite de Finno Air Excedido',
        description: `O projeto possui ${finnoAirCount} keypads Finno Air, mas o sistema suporta no máximo ${MAX_FINNO_AIR} keypads Finno Air.`,
        quantity: finnoAirCount,
        category: 'Accessory',
        reasoning:
          'Regra de sistema: Máximo de 32 keypads Finno Air por projeto (até 2 antenas receptoras com 16 keypads cada).',
      });
    }

    const antennasNeeded = Math.ceil(finnoAirCount / FINNO_AIR_PER_ANTENNA);
    const antennaProduct = activeCatalog.find(
      (p) =>
        p.model === 'RRM-AIR' ||
        p.model === 'RFN-AIR-RX' ||
        p.type.toLowerCase().includes('antena') ||
        p.model.toLowerCase().includes('air-rx') ||
        p.model.toLowerCase().includes('air') ||
        (p.category === 'Accessory' && p.description?.toLowerCase().includes('finno air'))
    );

    if (antennaProduct) {
      items.push({
        sku: antennaProduct.model,
        name: `${antennaProduct.brand} ${antennaProduct.type}`,
        description: antennaProduct.description || 'Antena receptora RLink para keypads Finno Air',
        quantity: antennasNeeded,
        category: 'Accessory',
      });
    } else {
      items.push({
        sku: 'RRM-AIR',
        name: 'ROEHN Antena Receptora',
        description: 'Antena receptora RLink para keypads Finno Air (até 16 keypads por antena)',
        quantity: antennasNeeded,
        category: 'Accessory',
      });
    }
  }

  return items;
}

function scaleProcessorsAndValidateAddresses(
  items: BomItem[],
  activeCatalog: Product[],
  fullCatalog: Product[],
  catalogByModel: Map<string, Product>
): void {
  const addressStats = calculateBomStats(items, catalogByModel);
  const totalAddresses = addressStats.consumedAddr;

  const processorProduct =
    activeCatalog.find(isProcessorProduct) || fullCatalog.find(isProcessorProduct);
  const processorItem = items.find((item) => {
    const p = catalogByModel.get(item.sku);
    return p ? isProcessorProduct(p) : false;
  });

  if (processorItem) {
    const addressCapPerProcessor = Math.max(
      1,
      processorProduct?.suppliesAddress || DEFAULT_PROCESSOR_ADDRESS_CAP
    );
    const requiredProcessors = Math.max(1, Math.ceil(totalAddresses / addressCapPerProcessor));
    processorItem.quantity = requiredProcessors;

    if (requiredProcessors > 1) {
      processorItem.reasoning = `Processadoras adicionais necessárias para suprir ${totalAddresses} endereços (${addressCapPerProcessor} endereços por processadora).`;
    }
  }

  if (totalAddresses > MAX_RNET_ADDRESSES) {
    items.push({
      sku: 'ERROR-ADDRESS-LIMIT',
      name: 'ERRO CRÍTICO: Limite de Endereços Excedido',
      description: `O sistema consome ${totalAddresses} endereços, mas o limite técnico é de ${MAX_RNET_ADDRESSES} endereços RNET por sistema.`,
      quantity: 1,
      category: 'Accessory',
      reasoning:
        'O protocolo RNET suporta no máximo 250 dispositivos endereçáveis. Adicionar processadoras NÃO expande este limite.',
    });
  }
}

function resolvePnetDeficit(
  items: BomItem[],
  activeCatalog: Product[],
  catalogByModel: Map<string, Product>
): BomItem[] {
  const pnetStats = calculateBomStats(items, catalogByModel);
  let deficitPNET = pnetStats.consumedPNET - pnetStats.suppliedPNET;

  // Fase 2a: Upgrade preventivo de módulos de 0 portas para variantes com portas PNET
  if (deficitPNET > 0) {
    let changeMade = true;
    while (deficitPNET > 0 && changeMade) {
      changeMade = false;
      let bestCandidate: { index: number; product: Product; score: number } | null = null;

      for (let i = 0; i < items.length; i++) {
        if (deficitPNET <= 0) break;
        const item = items[i];
        if (item.quantity <= 0) continue;

        const p = catalogByModel.get(item.sku);
        if (!p || p.suppliesPNETPorts > 0) continue;

        const candidates = activeCatalog.filter(
          (up) =>
            up.category.toLowerCase() === p.category.toLowerCase() &&
            up.type.toLowerCase() === p.type.toLowerCase() &&
            up.suppliesPNETPorts > 0 &&
            up.channels >= p.channels
        );

        if (candidates.length === 0) continue;

        candidates.sort((a, b) => {
          if (b.suppliesPNETPorts !== a.suppliesPNETPorts) {
            return b.suppliesPNETPorts - a.suppliesPNETPorts;
          }
          return a.channels - b.channels;
        });

        const upgradeProduct = candidates[0];
        const portsUseful = Math.min(upgradeProduct.suppliesPNETPorts, deficitPNET);
        let score = portsUseful * 10;

        if (isRelayType(upgradeProduct.type)) score += 5;
        else if (isDimmerType(upgradeProduct.type) || isWiredShadeType(upgradeProduct.type)) score += 4;
        else score += 1;

        if (!bestCandidate || score > bestCandidate.score) {
          bestCandidate = { index: i, product: upgradeProduct, score };
        }
      }

      if (bestCandidate) {
        const item = items[bestCandidate.index];
        item.quantity -= 1;
        items.push({
          sku: bestCandidate.product.model,
          name: `${bestCandidate.product.brand} ${bestCandidate.product.type}`,
          description:
            bestCandidate.product.description ||
            `${bestCandidate.product.category} (${bestCandidate.product.channels} Ch)`,
          quantity: 1,
          category: item.category,
          reasoning: 'Modelo atualizado para provisão de portas PNET.',
        });

        deficitPNET -= bestCandidate.product.suppliesPNETPorts;
        changeMade = true;
      }
    }
  }

  const nextItems = items.filter((i) => i.quantity > 0);

  // Fase 2b: Adição residual de módulos provedores de PNET
  if (deficitPNET > 0) {
    const pnetCandidates = activeCatalog
      .filter((p) => p.suppliesPNETPorts > 0)
      .sort((a, b) => {
        const aIsRelay = isRelayType(a.type);
        const bIsRelay = isRelayType(b.type);
        if (aIsRelay && !bIsRelay) return -1;
        if (!aIsRelay && bIsRelay) return 1;

        const aIsDimmer = isDimmerType(a.type);
        const bIsDimmer = isDimmerType(b.type);
        if (aIsDimmer && !bIsDimmer) return 1;
        if (!aIsDimmer && bIsDimmer) return -1;

        return a.channels - b.channels;
      });

    if (pnetCandidates.length === 0) {
      nextItems.push({
        sku: 'MISSING-PNET-MODULE',
        name: 'Déficit de Portas PNET',
        description: `O sistema precisa de ${deficitPNET} portas PNET.`,
        quantity: 1,
        category: 'Accessory',
        reasoning: 'Erro: Nenhum dispositivo para portas PNET.',
      });
    } else {
      const pnetBom = getOptimizedBom(deficitPNET, pnetCandidates, (p) => p.suppliesPNETPorts);
      pnetBom.forEach((qty, product) => {
        nextItems.push({
          sku: product.model,
          name: `${product.brand} ${product.type}`,
          description: product.description || 'Expansão de Portas PNET (Módulo)',
          quantity: qty,
          category: 'Accessory',
          reasoning: 'Modelo atualizado para provisão de portas PNET',
        });
      });
    }
  }

  return nextItems;
}

function resolvePowerRequirements(
  items: BomItem[],
  activeCatalog: Product[],
  catalogByModel: Map<string, Product>
): { moduleLoadL: number; availableGeneralL: number } {
  // 3a. Balanço de NPower (Rede RNET)
  const stats = calculateBomStats(items, catalogByModel);
  const deficitN = stats.consumedN - stats.suppliedN;

  if (deficitN > 0) {
    const nCandidates = activeCatalog.filter(
      (p) => p.suppliesNPower > 0 && !p.type.toLowerCase().includes('process')
    );

    if (nCandidates.length === 0) {
      items.push({
        sku: 'MISSING-N-PWR',
        name: 'Déficit de Alimentação de Rede (NPower)',
        description: `O sistema precisa de ${deficitN.toFixed(2)} unidades de NPower.`,
        quantity: 1,
        category: 'Accessory',
        reasoning: 'Erro: Nenhum dispositivo para prover potência RNET.',
      });
    } else {
      const nBom = getOptimizedBom(deficitN, nCandidates, (p) => p.suppliesNPower);
      nBom.forEach((qty, product) => {
        items.push({
          sku: product.model,
          name: `${product.brand} ${product.type}`,
          description: product.description || 'Fonte de Alimentação de Rede',
          quantity: qty,
          category: 'Accessory',
        });
      });
    }
  }

  // 3b. Fontes de Alimentação Dedicadas (Processadores / Hubs)
  const totalDedPSNeeded = items.reduce((sum, item) => {
    const p = catalogByModel.get(item.sku);
    return p?.requiresDedicatedPS ? sum + item.quantity : sum;
  }, 0);

  const dedicatedPSItems = new Set<BomItem>();

  if (totalDedPSNeeded > 0) {
    const psCandidates = activeCatalog
      .filter((p) => (p.type === 'Power Supply' || p.type === 'Fonte de Alimentação') && p.suppliesLPower > 0)
      .sort((a, b) => b.suppliesLPower - a.suppliesLPower);

    if (psCandidates.length > 0) {
      const primaryPS = psCandidates[0];
      const dedicatedItem: BomItem = {
        sku: primaryPS.model,
        name: `${primaryPS.brand} ${primaryPS.type}`,
        description: primaryPS.description || 'Fonte de Alimentação Dedicada',
        quantity: totalDedPSNeeded,
        category: 'Accessory',
        reasoning: 'Fonte dedicada para processadora ou hub adicionada.',
      };
      items.push(dedicatedItem);
      dedicatedPSItems.add(dedicatedItem);
    } else {
      items.push({
        sku: 'MISSING-PWR-SUPPLY',
        name: 'Fonte de Alimentação Ausente',
        description: 'Nenhuma fonte de alimentação encontrada no catálogo para dispositivos dedicados.',
        quantity: totalDedPSNeeded,
        category: 'Accessory',
        reasoning: 'Erro: Falta de fonte dedicada.',
      });
    }
  }

  // 3c. Balanço de LPower (Barramento lógico de módulos)
  let moduleLoadL = 0;
  let availableGeneralL = 0;

  for (const item of items) {
    const p = catalogByModel.get(item.sku);
    if (!p) continue;

    const isDedicatedPS =
      dedicatedPSItems.has(item) ||
      item.reasoning?.includes('Dedicated Power Supply') ||
      item.reasoning?.includes('Fonte de alimentação dedicada');

    if (p.requiresDedicatedPS || isDedicatedPS) {
      continue;
    }

    moduleLoadL += p.consumesLPower * item.quantity;
    availableGeneralL += p.suppliesLPower * item.quantity;
  }

  const deficitL = moduleLoadL - availableGeneralL;

  if (deficitL > 0) {
    const lCandidates = activeCatalog.filter((p) => p.suppliesLPower > 0);

    if (lCandidates.length === 0) {
      items.push({
        sku: 'MISSING-L-PWR',
        name: 'Déficit de Alimentação de Linha (LPower)',
        description: `Módulos precisam de ${deficitL.toFixed(2)} unidades de LPower.`,
        quantity: 1,
        category: 'Accessory',
        reasoning: 'Erro: Nenhum dispositivo para prover potência para os módulos.',
      });
    } else {
      const lBom = getOptimizedBom(deficitL, lCandidates, (p) => p.suppliesLPower);
      lBom.forEach((qty, product) => {
        items.push({
          sku: product.model,
          name: `${product.brand} ${product.type}`,
          description: product.description || 'Fonte de Alimentação de Linha',
          quantity: qty,
          category: 'Accessory',
        });
        availableGeneralL += product.suppliesLPower * qty;
      });
    }
  }

  return { moduleLoadL, availableGeneralL };
}

function aggregateBomItems(items: BomItem[], catalogByModel: Map<string, Product>): BomItem[] {
  const aggregatedMap = new Map<string, BomItem>();

  for (const item of items) {
    const existing = aggregatedMap.get(item.sku);
    if (existing) {
      existing.quantity += item.quantity;
      if (item.reasoning) {
        if (existing.reasoning) {
          if (existing.reasoning !== item.reasoning) {
            existing.reasoning = `${existing.reasoning} | ${item.reasoning}`;
          }
        } else {
          existing.reasoning = item.reasoning;
        }
      }
    } else {
      aggregatedMap.set(item.sku, { ...item });
    }
  }

  const finalItems = Array.from(aggregatedMap.values());
  for (const item of finalItems) {
    if (!item.code) {
      const product = catalogByModel.get(item.sku);
      if (product) {
        item.code = formatProductCode(product);
      }
    }
  }

  return finalItems;
}

export const generateSpecification = async (
  inputs: ProjectInputs,
  catalog: Product[]
): Promise<SpecificationResult> => {
  const activeCounts = inputs.counts;
  const activeCatalog = catalog.filter((p) => p.active !== false);
  const catalogByModel = buildCatalogModelMap(catalog);

  // Estágio 1: Alocação funcional inicial e escalonamento de processadoras
  let items = allocateInitialModules(activeCounts, activeCatalog);
  scaleProcessorsAndValidateAddresses(items, activeCatalog, catalog, catalogByModel);

  // Estágio 2: Verificação de portas PNET (upgrade preventivo e adição residual)
  items = resolvePnetDeficit(items, activeCatalog, catalogByModel);

  // Estágio 3: Balanço de alimentação (NPower, Fontes Dedicadas e LPower)
  const { moduleLoadL, availableGeneralL } = resolvePowerRequirements(
    items,
    activeCatalog,
    catalogByModel
  );

  // Estágio 4: Agregação final e cálculo de estatísticas
  const finalItems = aggregateBomItems(items, catalogByModel);
  const totalDevices = Object.values(activeCounts).reduce((a, b) => a + b, 0);
  const summaryCounts = calculateCategorySummaryCounts(activeCounts);
  const finalStats = calculateBomStats(finalItems, catalogByModel);

  return {
    items: finalItems,
    totalDevices,
    summary: 'Especificação gerada.',
    powerStats: {
      busLPower: {
        consumed: moduleLoadL,
        supplied: availableGeneralL,
      },
      nPower: {
        consumed: finalStats.consumedN,
        supplied: finalStats.suppliedN,
      },
    },
    addressStats: {
      consumed: finalStats.consumedAddr,
      supplied: Math.min(finalStats.suppliedAddr, MAX_RNET_ADDRESSES),
    },
    pnetStats: {
      consumed: finalStats.consumedPNET,
      supplied: finalStats.suppliedPNET,
    },
    categoryCounts: toCalculatorCategoryCounts(summaryCounts),
  };
};