import { CategoryCounts, DeviceType, Product } from '../types';

export const MAX_RNET_ADDRESSES = 250;
export const MAX_FINNO_AIR = 32;
export const FINNO_AIR_PER_ANTENNA = 16;
export const DEFAULT_PROCESSOR_ADDRESS_CAP = 100;

export interface CategorySummaryCounts {
  lightingCount: number;
  shadeCount: number;
  climateCount: number;
  quanticaCount: number;
  finnoCount: number;
  bianniCount: number;
  ionCount: number;
  keypadCount: number;
  sensorCount: number;
}

export interface DeviceFieldConfig {
  type: DeviceType;
  label: string;
  sublabel: string;
  max?: number;
  useCatalogMetadata?: boolean;
}

export interface KeypadFamilyConfig {
  id: string;
  title: string;
  countKey: keyof Pick<
    CategorySummaryCounts,
    'quanticaCount' | 'finnoCount' | 'bianniCount' | 'ionCount'
  >;
  devices: DeviceFieldConfig[];
}

export const LIGHTING_FIELDS: DeviceFieldConfig[] = [
  {
    type: DeviceType.LIGHT_DIMMER,
    label: 'Circuito Dimmer',
    sublabel: 'Circuitos de acionamento dimerizável',
  },
  {
    type: DeviceType.LIGHT_ONOFF,
    label: 'Circuito Liga/Desliga',
    sublabel: 'Circuitos de acionamento simples',
  },
  {
    type: DeviceType.LIGHT_PWM,
    label: 'Circuito PWM',
    sublabel: 'Circuitos de Fitas LED luminárias de controle PWM',
  },
  {
    type: DeviceType.LIGHT_DALI,
    label: 'Circuito DALI',
    sublabel: 'Circuitos com drivers endereçáveis DALI',
  },
  {
    type: DeviceType.LIGHT_0_10V,
    label: 'Circuito 0-10V',
    sublabel: 'Circuitos de controle analógico 0-10V',
  },
];

export const SHADE_FIELDS: DeviceFieldConfig[] = [
  {
    type: DeviceType.SHADE_WIRED,
    label: 'Cortina com Fio',
    sublabel: 'Cortinas ou persianas motorizadas',
  },
  {
    type: DeviceType.SHADE_WIRELESS,
    label: 'Cortina sem Fio',
    sublabel: 'Cortinas motorizadas com controle via RF',
  },
];

export const CLIMATE_FIELDS: DeviceFieldConfig[] = [
  {
    type: DeviceType.CLIMATE_IR,
    label: 'Ar-condicionado IR',
    sublabel: 'Splits de ar-condicionado com controle IR',
  },
  {
    type: DeviceType.CLIMATE_VRV,
    label: 'Ar-condicionado VRV/VRF',
    sublabel: 'Evaporadoras de ar-condicionado centralizado',
  },
];

export const KEYPAD_FAMILIES: KeypadFamilyConfig[] = [
  {
    id: 'quantica',
    title: 'Família QUANTICA',
    countKey: 'quanticaCount',
    devices: [
      {
        type: DeviceType.KEYPAD_QUANTICA_K,
        label: 'Keypad',
        sublabel: 'Keypad série Quantica K',
        useCatalogMetadata: true,
      },
      {
        type: DeviceType.KEYPAD_QUANTICA_P,
        label: 'Pulsador',
        sublabel: 'Pulsador série Quantica P',
        useCatalogMetadata: true,
      },
      {
        type: DeviceType.KEYPAD_QUANTICA_THERMOPAD,
        label: 'Thermopad',
        sublabel: 'Thermopad Quantica',
        useCatalogMetadata: true,
      },
    ],
  },
  {
    id: 'finno',
    title: 'Família FINNO',
    countKey: 'finnoCount',
    devices: [
      {
        type: DeviceType.KEYPAD_FINNO_K,
        label: 'Keypad',
        sublabel: 'Keypad série Finno K',
        useCatalogMetadata: true,
      },
      {
        type: DeviceType.KEYPAD_FINNO_AIR,
        label: 'Air',
        sublabel: 'Keypad série Finno Air',
        max: MAX_FINNO_AIR,
        useCatalogMetadata: true,
      },
      {
        type: DeviceType.KEYPAD_FINNO_P,
        label: 'Pulsador',
        sublabel: 'Pulsador série Finno P',
        useCatalogMetadata: true,
      },
    ],
  },
  {
    id: 'bianni',
    title: 'Família BIANNI',
    countKey: 'bianniCount',
    devices: [
      {
        type: DeviceType.KEYPAD_BIANNI_K,
        label: 'Keypad',
        sublabel: 'Keypad série Bianni',
        useCatalogMetadata: true,
      },
    ],
  },
  {
    id: 'ion',
    title: 'Família ION',
    countKey: 'ionCount',
    devices: [
      {
        type: DeviceType.KEYPAD_ION,
        label: 'Keypad',
        sublabel: 'Keypad série ION',
        useCatalogMetadata: true,
      },
    ],
  },
];

export const SENSOR_FIELDS: DeviceFieldConfig[] = [
  {
    type: DeviceType.SENSOR_WIDELUX,
    label: 'Widelux',
    sublabel: 'Sensor avançado de luz e movimento',
    useCatalogMetadata: true,
  },
  {
    type: DeviceType.SENSOR_XRAY,
    label: 'X-Ray',
    sublabel: 'Sensor de temperatura e qualidade do ar',
    useCatalogMetadata: true,
  },
  {
    type: DeviceType.SENSOR_NANO,
    label: 'Nano',
    sublabel: 'Sensor de movimento simples',
    useCatalogMetadata: true,
  },
];

export function formatProductCode(product: Pick<Product, 'id' | 'code'>): string | number {
  return product.code !== undefined ? product.code : product.id === 0 ? '0000' : product.id;
}

export function createZeroedCounts(
  currentCounts?: Record<DeviceType, number>
): Record<DeviceType, number> {
  const keys = (currentCounts ? Object.keys(currentCounts) : Object.values(DeviceType)) as DeviceType[];
  return keys.reduce((acc, key) => {
    acc[key] = 0;
    return acc;
  }, {} as Record<DeviceType, number>);
}

export function calculateCategorySummaryCounts(
  counts: Record<DeviceType, number>
): CategorySummaryCounts {
  const lightingCount =
    (counts[DeviceType.LIGHT_ONOFF] || 0) +
    (counts[DeviceType.LIGHT_DIMMER] || 0) +
    (counts[DeviceType.LIGHT_0_10V] || 0) +
    (counts[DeviceType.LIGHT_PWM] || 0) +
    (counts[DeviceType.LIGHT_DALI] || 0);

  const shadeCount =
    (counts[DeviceType.SHADE_WIRED] || 0) +
    (counts[DeviceType.SHADE_WIRELESS] || 0);

  const climateCount =
    (counts[DeviceType.CLIMATE_IR] || 0) +
    (counts[DeviceType.CLIMATE_VRV] || 0);

  const quanticaCount =
    (counts[DeviceType.KEYPAD_QUANTICA_K] || 0) +
    (counts[DeviceType.KEYPAD_QUANTICA_P] || 0) +
    (counts[DeviceType.KEYPAD_QUANTICA_THERMOPAD] || 0);

  const finnoCount =
    (counts[DeviceType.KEYPAD_FINNO_K] || 0) +
    (counts[DeviceType.KEYPAD_FINNO_AIR] || 0) +
    (counts[DeviceType.KEYPAD_FINNO_P] || 0);

  const bianniCount = counts[DeviceType.KEYPAD_BIANNI_K] || 0;
  const ionCount = counts[DeviceType.KEYPAD_ION] || 0;
  const keypadCount = quanticaCount + finnoCount + bianniCount + ionCount;

  const sensorCount =
    (counts[DeviceType.SENSOR_WIDELUX] || 0) +
    (counts[DeviceType.SENSOR_XRAY] || 0) +
    (counts[DeviceType.SENSOR_NANO] || 0);

  return {
    lightingCount,
    shadeCount,
    climateCount,
    quanticaCount,
    finnoCount,
    bianniCount,
    ionCount,
    keypadCount,
    sensorCount,
  };
}

export function toCalculatorCategoryCounts(summary: CategorySummaryCounts): CategoryCounts {
  return {
    lighting: summary.lightingCount,
    shading: summary.shadeCount,
    climate: summary.climateCount,
    keypads: summary.keypadCount,
    sensors: summary.sensorCount,
  };
}
