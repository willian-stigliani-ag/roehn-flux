import React from 'react';
import { Plus, Minus } from 'lucide-react';

interface CounterInputProps {
  label: string;
  sublabel?: string;
  value: number;
  onChange: (val: number) => void;
  icon?: React.ReactNode;
  max?: number;
  disabled?: boolean;
}

export const CounterInput: React.FC<CounterInputProps> = ({ 
  label, 
  sublabel,
  value, 
  onChange, 
  icon,
  max,
  disabled = false
}) => {
  const handleIncrement = () => {
    if (disabled) return;
    if (max !== undefined && value >= max) return;
    onChange(value + 1);
  };
  const handleDecrement = () => {
    if (disabled) return;
    onChange(Math.max(0, value - 1));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    let newValue = parseInt(e.target.value, 10);
    if (isNaN(newValue)) newValue = 0;
    newValue = Math.max(0, newValue);
    if (max !== undefined && newValue > max) {
      newValue = max;
    }
    onChange(newValue);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (disabled) return;
    e.target.select();
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (disabled) return;
    let val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 0) {
      onChange(0);
    } else if (max !== undefined && val > max) {
      onChange(max);
    }
  };

  const isActive = value > 0 && !disabled;
  const isMaxReached = max !== undefined && value >= max;

  return (
    <div 
      className={`group flex flex-col justify-between h-full p-3.5 rounded-xl border transition-colors ${
        disabled
          ? 'border-gray-200/90 bg-gray-50/75 opacity-60 cursor-not-allowed select-none'
          : isActive 
            ? 'border-neutral-800 shadow-2xs bg-white' 
            : 'border-gray-200 hover:border-gray-300 shadow-2xs bg-white'
      }`}
    >
      <div className="min-w-0 flex-1 mb-3">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            {icon && (
              <div className={`shrink-0 transition-colors ${disabled ? 'text-gray-300' : isActive ? 'text-neutral-900' : 'text-gray-400'}`}>
                {icon}
              </div>
            )}
            <div className={`text-sm font-semibold leading-snug truncate transition-colors ${disabled ? 'text-gray-400 line-through decoration-gray-300' : isActive ? 'text-neutral-950' : 'text-gray-800'}`}>
              {label}
            </div>
          </div>
          {disabled && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-gray-200 text-gray-500 shrink-0">
              Inativo
            </span>
          )}
        </div>
        {sublabel && (
          <div className={`text-xs leading-tight mt-1 line-clamp-2 ${disabled ? 'text-gray-400/80 italic' : 'text-gray-400'}`}>
            {disabled ? `${sublabel} (Indisponível no catálogo)` : sublabel}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-gray-100 mt-auto">
        <span className="text-xs font-medium text-gray-400">
          Quantidade
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleDecrement}
            disabled={disabled || value === 0}
            className="w-7 h-7 flex items-center justify-center rounded-md border border-gray-200 bg-white hover:bg-gray-100 active:scale-95 disabled:opacity-20 disabled:hover:bg-white text-gray-600 transition-colors cursor-pointer disabled:cursor-not-allowed shadow-2xs"
            type="button"
            tabIndex={-1}
            aria-label={`Diminuir ${label}`}
          >
            <Minus size={13} strokeWidth={2.5} />
          </button>
          <input
            type="number"
            min="0"
            max={max}
            disabled={disabled}
            value={disabled ? '0' : value.toString()}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={`w-11 text-center font-bold text-sm py-1 rounded-md border outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
              disabled
                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                : isActive
                  ? 'bg-white border-[#746554]/50 focus:border-[#746554] focus:ring-1 focus:ring-[#746554]/25 text-neutral-950 shadow-2xs'
                  : 'bg-gray-50 border-gray-200 text-gray-600 focus:bg-white focus:border-[#746554] focus:ring-1 focus:ring-[#746554]/20 focus:text-neutral-900'
            }`}
          />
          <button
            onClick={handleIncrement}
            disabled={disabled || isMaxReached}
            className="w-7 h-7 flex items-center justify-center rounded-md border border-neutral-300 bg-neutral-900 hover:bg-neutral-800 text-white active:scale-95 disabled:opacity-20 disabled:hover:bg-neutral-900 transition-colors cursor-pointer disabled:cursor-not-allowed shadow-2xs"
            type="button"
            tabIndex={-1}
            aria-label={`Aumentar ${label}`}
          >
            <Plus size={13} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
};
