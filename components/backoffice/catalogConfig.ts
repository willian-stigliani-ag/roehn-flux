import { Product, ProductCategory } from '../../types';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Processor',
  'Lighting Control',
  'Shades Control',
  'HVAC Control',
  'Power Supply',
  'Keypad',
  'Sensor',
  'Accessory',
];

export function getTypesForCategory(cat: ProductCategory): string[] {
  switch (cat) {
    case 'Processor':
      return ['Processador'];
    case 'Lighting Control':
      return ['Relé', 'On/Off', 'Dimer', '0-10V', 'PWM', 'DALI'];
    case 'Shades Control':
      return ['Cabeada', 'Sem Fio'];
    case 'HVAC Control':
      return ['Infravermelho', 'VRV/VRF'];
    case 'Power Supply':
      return ['Alim. Barramento', 'Auxiliar', 'Fonte de Alimentação'];
    case 'Keypad':
      return [
        'Quantica Keypad',
        'Quantica Pulsador',
        'Finno Keypad',
        'Finno Air',
        'Finno Pulsador',
        'Bianni Keypad',
        'ION Keypad',
      ];
    case 'Sensor':
      return ['Nano', 'Widelux', 'X-Ray', 'Movimento', 'Presença', 'Lux', 'Temp'];
    case 'Accessory':
      return [
        'Fonte de Alimentação',
        'Alim. Barramento',
        'Antena Receptora',
        'Gateway',
        'Repetidor',
        'Cabo',
        'Montagem',
      ];
    default:
      return ['Padrão'];
  }
}

export const DEFAULT_NEW_PRODUCT: Product = {
  id: 1000,
  code: '0000',
  brand: 'ROEHN',
  model: '',
  description: '',
  category: 'Keypad',
  type: 'Quantica Keypad',
  channels: 1,
  suppliesLPower: 0,
  suppliesNPower: 0,
  suppliesAddress: 0,
  suppliesPNETPorts: 0,
  consumesLPower: 0,
  consumesNPower: 2,
  consumesAddress: 1,
  consumesPNETPorts: 0,
  requiresDedicatedPS: false,
  active: true,
};
