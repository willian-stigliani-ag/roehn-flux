import React from 'react';
import { ChevronDown } from 'lucide-react';

interface CategoryAccordionProps {
  title: string;
  icon: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  count: number;
  singularLabel: string;
  pluralLabel: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const CategoryAccordion: React.FC<CategoryAccordionProps> = ({
  title,
  icon,
  isExpanded,
  onToggle,
  count,
  singularLabel,
  pluralLabel,
  bodyClassName = 'p-4 sm:p-5 pt-1 sm:pt-2 border-t border-gray-100 animate-fade-in',
  children,
}) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden transition-all">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors cursor-pointer select-none"
      >
        <div className="flex items-center gap-2.5 font-bold text-xs sm:text-sm text-gray-800 uppercase tracking-wider">
          <div
            className={`p-1.5 rounded-lg transition-colors ${
              isExpanded ? 'bg-[#746554]/10 text-[#746554]' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {icon}
          </div>
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-2.5">
          {count > 0 && (
            <span className="h-5 inline-flex items-center px-2.5 text-xs font-semibold leading-none text-neutral-900 bg-gray-100 rounded-full border border-gray-200/80">
              {count} {count === 1 ? singularLabel : pluralLabel}
            </span>
          )}
          <ChevronDown
            size={18}
            className={`text-gray-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-gray-700' : ''
            }`}
          />
        </div>
      </button>

      {isExpanded && <div className={bodyClassName}>{children}</div>}
    </div>
  );
};
