import { useDebouncedDraft } from '../hooks/useDebouncedDraft';
import type { TextFilterConfig } from '../types/dataTable.types';
import type { FilterControlProps } from './filterControl.types';
import { FilterTextField } from './FilterTextField';

const isSameText = (a: string, b: string) => a.trim() === b.trim();

export function TextFilter<T>({ config, label, value, onChange, placeholder }: FilterControlProps<TextFilterConfig<T>>) {
  const { draft, setDraft, commit } = useDebouncedDraft({
    value: value === undefined ? '' : String(value),
    onCommit: onChange,
    delayMs: config.debounceMs,
    isEqual: isSameText,
  });

  return (
    <FilterTextField
      label={label}
      value={draft}
      placeholder={placeholder ?? config.placeholder ?? 'Buscar…'}
      onChange={setDraft}
      onClear={() => commit('')}
      onSubmit={() => commit(draft)}
    />
  );
}
