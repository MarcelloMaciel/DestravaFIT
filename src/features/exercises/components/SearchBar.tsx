import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Pesquisar exercício por nome...',
}: SearchBarProps) {
  return (
    <div className="relative flex items-center">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[var(--text-muted)]"
      />
      <input
        type="search"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Buscar exercício pelo nome ou apelido"
        className="min-h-[46px] w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-12 pl-10 text-[16px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs transition-colors focus:border-[var(--accent)] focus:outline-2 focus:outline-[var(--accent)]/25"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar busca"
          className="absolute right-1 flex h-[44px] w-[44px] items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
