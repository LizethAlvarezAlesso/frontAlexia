import { useDebouncedDraft } from '../hooks/useDebouncedDraft';
import type { DateFilterConfig } from '../types/dataTable.types';
import type { FilterControlProps } from './filterControl.types';
import { FilterTextField } from './FilterTextField';

/** El debounce evita aplicar los años intermedios (0002, 0020…) que emite el navegador al teclear. */
export function DateFilter<T>({ config, label, value, onChange }: FilterControlProps<DateFilterConfig<T>>) {
  const { draft, setDraft, commit } = useDebouncedDraft({
    value: value === undefined ? '' : String(value),
    onCommit: onChange,
    delayMs: config.debounceMs,
  });

  return (
    <FilterTextField
      type="date"
      label={label}
      value={draft}
      inputProps={{ min: config.min, max: config.max }}
      onChange={setDraft}
      onClear={() => commit('')}
      onSubmit={() => commit(draft)}
    />
  );
}
