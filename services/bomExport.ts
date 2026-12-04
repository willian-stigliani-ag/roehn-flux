import * as XLSX from 'xlsx';
import { BomItem } from '../types';

export type LogicalGroupId =
  | 'central_modules'
  | 'remote_modules'
  | 'keypads'
  | 'sensors'
  | 'accessories';

export interface LogicalGroupConfig {
  id: LogicalGroupId;
  title: string;
  subtitle: string;
}

export interface GroupedBomSection extends LogicalGroupConfig {
  items: BomItem[];
  totalQty: number;
}

const CATEGORY_ORDER: BomItem['category'][] = [
  'Controller',
  'Lighting',
  'Shading',
  'Climate',
  'User Interface',
  'Sensors',
  'Accessory',
];

const GROUP_ORDER: LogicalGroupId[] = [
  'central_modules',
  'remote_modules',
  'keypads',
  'sensors',
  'accessories',
];

const LOGICAL_GROUPS: Record<LogicalGroupId, LogicalGroupConfig> = {
  central_modules: {
    id: 'central_modules',
    title: 'Módulos centrais',
    subtitle: 'Processadores, dimmers, relés e gateways para trilho DIN',
  },
  remote_modules: {
    id: 'remote_modules',
    title: 'Módulos remotos',
    subtitle: 'Módulos PWM, emissores infravermelho e gateways remotos',
  },
  keypads: {
    id: 'keypads',
    title: 'Keypads',
    subtitle: 'Teclados de parede, keypads e pulsadores de comando',
  },
  sensors: {
    id: 'sensors',
    title: 'Sensores',
    subtitle: 'Sensores de presença, luminosidade, qualidade do ar e movimento',
  },
  accessories: {
    id: 'accessories',
    title: 'Acessórios',
    subtitle: 'Fontes de alimentação, hubs de rede, antenas receptoras e periféricos',
  },
};

function isPowerOrHub(item: BomItem): boolean {
  const sku = item.sku.toUpperCase();
  return sku.includes('PWR') || sku.includes('HUB') || sku.includes('FONTE');
}

export function getLogicalGroup(item: BomItem): LogicalGroupId {
  // Fontes e hubs se enquadram na categoria de acessórios, mesmo que tenham o prefixo RDP
  if (isPowerOrHub(item)) return 'accessories';
  if (item.category === 'User Interface') return 'keypads';
  if (item.category === 'Sensors') return 'sensors';
  if (item.sku.startsWith('RRM')) return 'remote_modules';
  if (
    item.sku.startsWith('RDP') ||
    item.category === 'Controller' ||
    item.category === 'Lighting' ||
    item.category === 'Shading' ||
    item.category === 'Climate'
  ) {
    return 'central_modules';
  }
  return 'accessories';
}

export function groupAndSortBomItems(items: BomItem[]): GroupedBomSection[] {
  const sortedItems = [...items].sort((a, b) => {
    const indexA = CATEGORY_ORDER.indexOf(a.category);
    const indexB = CATEGORY_ORDER.indexOf(b.category);
    const safeIndexA = indexA === -1 ? 999 : indexA;
    const safeIndexB = indexB === -1 ? 999 : indexB;
    return safeIndexA - safeIndexB;
  });

  return GROUP_ORDER.map((groupId) => {
    const groupConfig = LOGICAL_GROUPS[groupId];
    const groupItems = sortedItems.filter((item) => getLogicalGroup(item) === groupId);
    const totalQty = groupItems.reduce((sum, i) => sum + i.quantity, 0);
    return {
      ...groupConfig,
      items: groupItems,
      totalQty,
    };
  }).filter((g) => g.items.length > 0);
}

export function exportBomToExcel(params: {
  groupedItems: GroupedBomSection[];
  projectName: string;
  integratorName?: string;
}): void {
  const { groupedItems, projectName, integratorName } = params;
  const rows: (string | number)[][] = [];

  rows.push(['ROEHN FLUX - LISTA DE MATERIAIS']);
  rows.push(['Projeto:', projectName || '-']);
  rows.push(['Integrador:', integratorName || '-']);
  rows.push(['Data da Emissão:', new Date().toLocaleDateString('pt-BR')]);
  rows.push([]);

  rows.push(['LISTA DE MATERIAIS']);
  rows.push(['Código', 'Modelo', 'Quantidade', 'Descrição', 'Observações Técnicas']);

  groupedItems.forEach((group) => {
    group.items.forEach((item) => {
      rows.push([
        item.code || '-',
        item.sku,
        item.quantity,
        item.description,
        item.reasoning || '-',
      ]);
    });
  });

  rows.push([]);
  rows.push(['AVISO DE RESPONSABILIDADE TÉCNICA:']);
  rows.push([
    'Esta especificação é gerada automaticamente com base em padrões de engenharia. Revise esta lista de materiais para garantir atendimento a todos os requisitos técnicos do projeto antes da aquisição ou instalação.',
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 14 }, // Código
    { wch: 18 }, // Modelo
    { wch: 14 }, // Quantidade
    { wch: 60 }, // Descrição
    { wch: 60 }, // Observações Técnicas
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Lista de Materiais');

  const dateStr = new Date().toISOString().split('T')[0];
  const safeProjectName = (projectName || 'Projeto').replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const filename = `${safeProjectName}_especificacao_roehn_flux_${dateStr}.xlsx`;

  XLSX.writeFile(workbook, filename);
}

export function formatBomAsText(params: {
  groupedItems: GroupedBomSection[];
  allItems: BomItem[];
  projectName: string;
  integratorName?: string;
  showReasoning: boolean;
}): string {
  const { groupedItems, allItems, projectName, integratorName, showReasoning } = params;
  const lines: string[] = [];

  lines.push('ROEHN FLUX - LISTA DE MATERIAIS');
  lines.push(`Projeto: ${projectName || '-'}`);
  lines.push(`Integrador: ${integratorName || '-'}`);
  lines.push(`Data: ${new Date().toLocaleDateString('pt-BR')}`);
  lines.push('');

  const codWidth = Math.max(3, ...allItems.map((i) => String(i.code || '-').length));
  const modelWidth = Math.max(6, ...allItems.map((i) => String(i.sku || '').length));
  const qtdWidth = Math.max(3, ...allItems.map((i) => String(i.quantity).length));

  const headerCod = 'COD'.padEnd(codWidth);
  const headerModel = 'MODELO'.padEnd(modelWidth);
  const headerQtd = 'QTD'.padEnd(qtdWidth);
  const headerLine = `${headerCod} | ${headerModel} | ${headerQtd} | Descrição`;

  groupedItems.forEach((group) => {
    lines.push(`[${group.title.toUpperCase()}]`);
    lines.push(headerLine);
    group.items.forEach((item) => {
      const colCod = String(item.code || '-').padEnd(codWidth);
      const colModel = String(item.sku || '').padEnd(modelWidth);
      const colQtd = String(item.quantity).padEnd(qtdWidth);
      lines.push(`${colCod} | ${colModel} | ${colQtd} | ${item.description}`);
      if (showReasoning && item.reasoning) {
        lines.push(`   Obs: ${item.reasoning}`);
      }
    });
    lines.push('');
  });

  lines.push('AVISO DE RESPONSABILIDADE TÉCNICA:');
  lines.push(
    'Esta especificação é gerada automaticamente com base em padrões de engenharia. Revise esta lista de materiais para garantir atendimento a todos os requisitos técnicos do projeto antes da aquisição ou instalação.'
  );

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fallback below
    }
  }

  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand('copy');
  document.body.removeChild(textArea);
}
