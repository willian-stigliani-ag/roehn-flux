import React from 'react';
import { AlertTriangle, Pencil } from 'lucide-react';

interface CapacityAlertCardProps {
  tone: 'warning' | 'error';
  title: string;
  message: string;
  onReset: () => void;
}

export const CapacityAlertCard: React.FC<CapacityAlertCardProps> = ({
  tone,
  title,
  message,
  onReset,
}) => {
  const badgeBg = tone === 'warning' ? 'bg-yellow-100' : 'bg-red-100';
  const iconColor = tone === 'warning' ? 'text-yellow-600' : 'text-red-600';

  return (
    <div id="alert-content" className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center space-y-6">
      <div className="flex justify-center">
        <div className={`p-4 ${badgeBg} rounded-full`}>
          <AlertTriangle className={`w-12 h-12 ${iconColor}`} />
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">{message}</p>
      </div>
      <button
        onClick={onReset}
        data-html2canvas-ignore="true"
        className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors shadow-sm"
      >
        <Pencil size={18} />
        Editar escopo
      </button>
    </div>
  );
};
