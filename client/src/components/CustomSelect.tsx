import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  height?: number;
  fontSize?: number;
  minWidth?: number | string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  height = 44,
  fontSize = 14,
  minWidth,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="custom-select"
      style={{ position: 'relative', width: '100%', minWidth }}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`custom-select-trigger ${open ? 'is-open' : ''}`}
        style={{
          height,
          fontSize,
        }}
      >
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: selectedOption ? 'var(--ink)' : 'var(--muted)',
          }}
        >
          {selectedOption ? selectedOption.label : placeholder || ''}
        </span>
        <ChevronDown
          size={16}
          strokeWidth={2.2}
          style={{
            flexShrink: 0,
            color: open ? 'var(--accent)' : 'var(--muted)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s var(--ease), color 0.2s var(--ease)',
          }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="custom-select-menu"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`custom-select-option ${isSelected ? 'is-selected' : ''}`}
                style={{ fontSize }}
              >
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {opt.label}
                </span>
                {isSelected && <Check size={15} strokeWidth={2.5} style={{ flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
