import { useDebouncedDraft } from '../hooks/useDebouncedDraft';
import type { NumberFilterConfig } from '../types/dataTable.types';
import { toNumber } from '../utils/value.utils';
import type { FilterControlProps } from './filterControl.types';
import { FilterTextField } from './FilterTextField';

const isSameNumber = (a: string, b: string) => toNumber(a) === toNumber(b);

export function NumberFilter<T>({ config, label, value, onChange, placeholder }: FilterControlProps<NumberFilterConfig<T>>) {
  const { draft, setDraft, commit } = useDebouncedDraft({
    value: value === undefined ? '' : String(value),
    onCommit: (text) => onChange(toNumber(text) ?? undefined),
    delayMs: config.debounceMs,
    isEqual: isSameNumber,
  });

  return (
    <FilterTextField
      type="number"
      label={label}
      value={draft}
      placeholder={placeholder ?? config.placeholder}
      inputProps={{ min: config.min, max: config.max, step: config.step ?? 'any' }}
      onChange={setDraft}
      onClear={() => commit('')}
      onSubmit={() => commit(draft)}
    />
  );
}
