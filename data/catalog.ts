import { Product, ProjectInputs, DeviceType } from '../types';
import catalogData from './catalog.json';

export const INITIAL_CATALOG: Product[] = catalogData as Product[];

export const INITIAL_STATE: ProjectInputs = {
  projectName: '',
  integratorName: '',
  counts: {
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
  }
};

export const DEVICE_TO_MODEL: Partial<Record<DeviceType, string>> = {
  [DeviceType.KEYPAD_QUANTICA_K]: 'RQR-K',
  [DeviceType.KEYPAD_QUANTICA_P]: 'RQR-P',
  [DeviceType.KEYPAD_QUANTICA_THERMOPAD]: 'RQR-T2',
  [DeviceType.KEYPAD_FINNO_K]: 'RFK',
  [DeviceType.KEYPAD_FINNO_AIR]: 'RFA',
  [DeviceType.KEYPAD_FINNO_P]: 'RFP',
  [DeviceType.KEYPAD_BIANNI_K]: 'RBX',
  [DeviceType.KEYPAD_ION]: 'RIS',
  [DeviceType.SENSOR_WIDELUX]: 'WIDELUX',
  [DeviceType.SENSOR_XRAY]: 'X-RAY',
  [DeviceType.SENSOR_NANO]: 'NANO',
};
