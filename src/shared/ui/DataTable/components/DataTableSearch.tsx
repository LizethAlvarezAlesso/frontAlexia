import { SearchField } from '../../SearchField/SearchField';
import { useDebouncedDraft } from '../hooks/useDebouncedDraft';

interface DataTableSearchProps {
  /** Texto aplicado. */
  value: string;
  onCommit: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

/** Lo escrito se ve al instante y se aplica tras una pausa; Enter o borrar lo aplican de inmediato. */
export function DataTableSearch({ value, onCommit, placeholder = 'Buscar', debounceMs }: DataTableSearchProps) {
  const { draft, setDraft, commit } = useDebouncedDraft({ value, onCommit, delayMs: debounceMs });

  return (
    <SearchField
      value={draft}
      onChange={(next) => (next === '' ? commit(next) : setDraft(next))}
      onSubmit={() => commit(draft)}
      placeholder={placeholder}
      ariaLabel="Buscar en la tabla"
      clearable
      fullWidth
    />
  );
}
