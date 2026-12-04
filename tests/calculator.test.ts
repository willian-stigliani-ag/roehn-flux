import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateSpecification } from '../services/calculator';
import { DeviceType, Product, ProjectInputs } from '../types';

const catalogPath = resolve(process.cwd(), 'data', 'catalog.json');
const baseCatalog = JSON.parse(readFileSync(catalogPath, 'utf-8')) as Product[];

function createEmptyCounts(): Record<DeviceType, number> {
  return {
    [DeviceType.LIGHT_ONOFF]: 0,
    [DeviceType.LIGHT_DIMMER]: 0,
    [DeviceType.LIGHT_0_10V]: 0,
    [DeviceType.LIGHT_PWM]: 0,
    [DeviceType.LIGHT_DALI]: 0,
    [DeviceType.SHADE_WIRED]: 0,
    [DeviceType.SHADE_WIRELESS]: 0,
    [DeviceType.CLIMATE_IR]: 0,
    [DeviceType.CLIMATE_VRV]: 0,
    [DeviceType.KEYPAD_QUANTICA_K]: 0,
    [DeviceType.KEYPAD_QUANTICA_P]: 0,
    [DeviceType.KEYPAD_QUANTICA_THERMOPAD]: 0,
    [DeviceType.KEYPAD_FINNO_K]: 0,
    [DeviceType.KEYPAD_FINNO_AIR]: 0,
    [DeviceType.KEYPAD_FINNO_P]: 0,
    [DeviceType.KEYPAD_BIANNI_K]: 0,
    [DeviceType.KEYPAD_ION]: 0,
    [DeviceType.SENSOR_WIDELUX]: 0,
    [DeviceType.SENSOR_XRAY]: 0,
    [DeviceType.SENSOR_NANO]: 0,
  };
}

function makeInputs(overrides: Partial<Record<DeviceType, number>> = {}): ProjectInputs {
  return {
    projectName: 'Projeto Teste',
    integratorName: 'Integrador Teste',
    counts: {
      ...createEmptyCounts(),
      ...overrides,
    },
  };
}

function qtyOf(items: { sku: string; quantity: number }[], sku: string): number {
  return items.find((i) => i.sku === sku)?.quantity ?? 0;
}

test('inclui processadora obrigatória e fonte dedicada mínima em projeto pequeno', async () => {
  const result = await generateSpecification(
    makeInputs({ [DeviceType.LIGHT_DIMMER]: 2 }),
    baseCatalog
  );

  assert.equal(qtyOf(result.items, 'RDP-M6'), 1);
  assert.equal(qtyOf(result.items, 'RDP-DIM4'), 1);
  // 1 fonte dedicada para RDP-M6 + 1 fonte de linha para suprir os 3W LPower do RDP-DIM4
  assert.equal(qtyOf(result.items, 'RDP-PWR60'), 2);
  assert.equal(result.addressStats.consumed, 1);
  assert.equal(result.addressStats.supplied, 100);
  assert.equal(result.powerStats.busLPower.consumed, 3);
  assert.equal(result.powerStats.busLPower.supplied, 60);
  assert.equal(result.powerStats.nPower.consumed, 0);
  assert.equal(result.powerStats.nPower.supplied, 50);
});

test('otimização Best-Fit para iluminação, persianas e climatização', async () => {
  const result = await generateSpecification(
    makeInputs({
      [DeviceType.LIGHT_DIMMER]: 10, // 1x RDP-DIM8 + 1x RDP-DIM4
      [DeviceType.LIGHT_ONOFF]: 20,  // 1x RDP-RL12 + 1x RDP-RL8
      [DeviceType.LIGHT_0_10V]: 5,   // 2x RDP-ZT4
      [DeviceType.LIGHT_PWM]: 5,     // 2x RRM-PWM4 (RDP-PWM6 está inativo no catalog.json)
      [DeviceType.LIGHT_DALI]: 130,  // 2x RDP-DL2
      [DeviceType.SHADE_WIRED]: 6,   // 1x RDP-LX4 + 1x RDP-LX2
      [DeviceType.SHADE_WIRELESS]: 33, // 2x RRM-GTW
      [DeviceType.CLIMATE_IR]: 3,    // 1x RDP-IR8 (8ch Best-Fit no catálogo ativo)
      [DeviceType.CLIMATE_VRV]: 33,  // 2x RDP-DK32
    }),
    baseCatalog
  );

  assert.equal(qtyOf(result.items, 'RDP-DIM8'), 1);
  assert.equal(qtyOf(result.items, 'RDP-DIM4'), 1);
  assert.equal(qtyOf(result.items, 'RDP-RL12'), 1);
  assert.equal(qtyOf(result.items, 'RDP-RL8'), 1);
  assert.equal(qtyOf(result.items, 'RDP-ZT4'), 2);
  assert.equal(qtyOf(result.items, 'RRM-PWM4'), 2);
  assert.equal(qtyOf(result.items, 'RDP-PWM6'), 0);
  assert.equal(qtyOf(result.items, 'RDP-DL2'), 2);
  assert.equal(qtyOf(result.items, 'RDP-LX4'), 1);
  assert.equal(qtyOf(result.items, 'RDP-LX2'), 1);
  assert.equal(qtyOf(result.items, 'RRM-GTW'), 2);
  assert.equal(qtyOf(result.items, 'RDP-IR8'), 1);
  assert.equal(qtyOf(result.items, 'RDP-DK32'), 2);
});

test('Finno Air dimensiona 1 antena até 16 keypads, 2 até 32, e gera erro crítico acima de 32', async () => {
  const upTo16 = await generateSpecification(
    makeInputs({ [DeviceType.KEYPAD_FINNO_AIR]: 16 }),
    baseCatalog
  );
  assert.equal(qtyOf(upTo16.items, 'RFA'), 16);
  assert.equal(qtyOf(upTo16.items, 'RRM-AIR'), 1);
  assert.equal(qtyOf(upTo16.items, 'ERROR-FINNO-AIR-LIMIT'), 0);

  const upTo32 = await generateSpecification(
    makeInputs({ [DeviceType.KEYPAD_FINNO_AIR]: 17 }),
    baseCatalog
  );
  assert.equal(qtyOf(upTo32.items, 'RFA'), 17);
  assert.equal(qtyOf(upTo32.items, 'RRM-AIR'), 2);
  assert.equal(qtyOf(upTo32.items, 'ERROR-FINNO-AIR-LIMIT'), 0);

  const over32 = await generateSpecification(
    makeInputs({ [DeviceType.KEYPAD_FINNO_AIR]: 33 }),
    baseCatalog
  );
  assert.equal(qtyOf(over32.items, 'ERROR-FINNO-AIR-LIMIT'), 33);
  assert.equal(qtyOf(over32.items, 'RRM-AIR'), 3);
});

test('escalona processadoras a cada 100 endereços e sinaliza erro crítico acima de 250 endereços', async () => {
  const scale2 = await generateSpecification(
    makeInputs({ [DeviceType.KEYPAD_QUANTICA_K]: 101 }),
    baseCatalog
  );
  assert.equal(qtyOf(scale2.items, 'RDP-M6'), 2);
  assert.equal(scale2.addressStats.consumed, 101);
  assert.equal(scale2.addressStats.supplied, 200);
  assert.equal(qtyOf(scale2.items, 'ERROR-ADDRESS-LIMIT'), 0);

  const over250 = await generateSpecification(
    makeInputs({ [DeviceType.KEYPAD_QUANTICA_K]: 251 }),
    baseCatalog
  );
  assert.equal(qtyOf(over250.items, 'RDP-M6'), 3);
  assert.equal(over250.addressStats.consumed, 251);
  assert.equal(over250.addressStats.supplied, 250);
  assert.equal(qtyOf(over250.items, 'ERROR-ADDRESS-LIMIT'), 1);
});

test('upgrade PNET substitui módulo de 0 portas por variante de 5 portas antes de adicionar extras', async () => {
  const upgraded = await generateSpecification(
    makeInputs({
      [DeviceType.LIGHT_ONOFF]: 4, // inicialmente 1x RDP-RL4 (0 PNET)
      [DeviceType.SENSOR_NANO]: 2, // consome 2 portas PNET
    }),
    baseCatalog
  );

  assert.equal(qtyOf(upgraded.items, 'RDP-RL4'), 0);
  assert.equal(qtyOf(upgraded.items, 'RDP-RL8'), 1);
  assert.equal(qtyOf(upgraded.items, 'NANO'), 2);
  assert.equal(upgraded.pnetStats.consumed, 2);
  assert.equal(upgraded.pnetStats.supplied, 5);

  // Sem módulos elegíveis para upgrade, adiciona módulo extra RDP-RL8
  const additive = await generateSpecification(
    makeInputs({
      [DeviceType.KEYPAD_QUANTICA_P]: 6, // precisa de 6 portas PNET -> 2x RDP-RL8
    }),
    baseCatalog
  );
  assert.equal(qtyOf(additive.items, 'RQR-P'), 6);
  assert.equal(qtyOf(additive.items, 'RDP-RL8'), 2);
  assert.equal(additive.pnetStats.consumed, 6);
  assert.equal(additive.pnetStats.supplied, 10);
});

test('balanceamento de NPower adiciona RDP-HUB6 com fonte dedicada e LPower soma fontes de linha sem contar fontes dedicadas', async () => {
  const result = await generateSpecification(
    makeInputs({
      [DeviceType.KEYPAD_QUANTICA_K]: 30, // 30 * 2W = 60W NPower (> 50W da RDP-M6) => +1x RDP-HUB6
      [DeviceType.LIGHT_DALI]: 200,        // 2x RDP-DL2 => 20W LPower (não dispara fonte extra ainda)
      [DeviceType.LIGHT_ONOFF]: 24,        // 2x RDP-RL12 => 12W LPower
    }),
    baseCatalog
  );

  assert.equal(qtyOf(result.items, 'RDP-M6'), 1);
  assert.equal(qtyOf(result.items, 'RDP-HUB6'), 1);
  // 1 fonte dedicada para RDP-M6 + 1 fonte dedicada para RDP-HUB6 = 2x RDP-PWR60
  // LPower consumido pelos módulos = 20 + 12 = 32W (> 0W disponível), então +1x RDP-PWR60 de linha = 3 total
  assert.equal(qtyOf(result.items, 'RDP-PWR60'), 3);
  assert.equal(result.powerStats.nPower.consumed, 60);
  assert.equal(result.powerStats.nPower.supplied, 100);
  assert.equal(result.powerStats.busLPower.consumed, 32);
  assert.equal(result.powerStats.busLPower.supplied, 60);
});

test('produtos inativos no catálogo são ignorados pelo cálculo', async () => {
  const customCatalog = baseCatalog.map((p) =>
    p.model === 'RDP-RL8' ? { ...p, active: false } : p
  );

  const result = await generateSpecification(
    makeInputs({ [DeviceType.LIGHT_ONOFF]: 8 }),
    customCatalog
  );

  assert.equal(qtyOf(result.items, 'RDP-RL8'), 0);
  assert.equal(qtyOf(result.items, 'RDP-RL12'), 1);
});

test('agrega quantidades e mescla observações sem duplicação de SKUs', async () => {
  const result = await generateSpecification(
    makeInputs({
      [DeviceType.LIGHT_ONOFF]: 4,
      [DeviceType.KEYPAD_QUANTICA_P]: 7, // faz upgrade de RL4->RL8 (5 PNET) + adiciona 1x RL8 (5 PNET)
    }),
    baseCatalog
  );

  const rl8Items = result.items.filter((i) => i.sku === 'RDP-RL8');
  assert.equal(rl8Items.length, 1);
  assert.equal(rl8Items[0].quantity, 2);
});
