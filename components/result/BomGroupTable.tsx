import React from 'react';
import { GroupedBomSection } from '../../services/bomExport';

interface BomGroupTableProps {
  groupedItems: GroupedBomSection[];
  showReasoning: boolean;
}

export const BomGroupTable: React.FC<BomGroupTableProps> = ({
  groupedItems,
  showReasoning,
}) => {
  return (
    <div id="bom-content" className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-gray-200 bg-gray-50/80">
        <h3 className="font-bold text-gray-900 text-base">Lista de Materiais</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Organizada por módulos de central, interfaces de campo e periféricos
        </p>
      </div>

      <div className="divide-y divide-gray-200">
        {groupedItems.map((group) => (
          <div key={group.id} className="p-4 sm:p-5">
            <div className="mb-2.5 pb-2 border-b border-gray-100">
              <h4 className="font-bold text-sm text-gray-900 leading-tight">{group.title}</h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50/70 text-gray-500 uppercase text-[11px] font-semibold tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-2.5 w-20 sm:w-24 whitespace-nowrap">Código</th>
                    <th className="px-4 py-2.5 w-28 sm:w-36 whitespace-nowrap">Modelo</th>
                    <th className="px-3 py-2.5 text-center w-14 sm:w-16 whitespace-nowrap">Qtd</th>
                    <th className="px-4 py-2.5">Descrição</th>
                    {showReasoning && (
                      <th className="px-4 py-2.5 w-1/3 min-w-[220px]">Observações</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {group.items.map((item, idx) => (
                    <tr key={`${item.sku}-${idx}`} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap align-top font-medium text-gray-600 text-sm">
                        {item.code || '-'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap align-top font-bold text-gray-900 text-sm">
                        {item.sku}
                      </td>
                      <td className="px-3 py-3 text-center align-top font-bold text-gray-900 text-sm">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3 text-gray-700 text-sm align-top leading-relaxed">
                        {item.description}
                      </td>
                      {showReasoning && (
                        <td className="px-4 py-3 text-gray-700 text-sm leading-relaxed align-top">
                          {item.reasoning && (
                            <ul className="list-disc list-outside ml-4 space-y-1 text-gray-700 text-sm">
                              {item.reasoning.split('|').map((r, i) => (
                                <li key={i}>{r.trim()}</li>
                              ))}
                            </ul>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
