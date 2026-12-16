import type { HTMLInputTypeAttribute, InputHTMLAttributes } from 'react';
import Stack from '@mui/material/Stack';
import { useDebouncedDraft } from '../hooks/useDebouncedDraft';
import type { FilterValue } from '../types/dataTable.types';
import { isRangeValue } from '../utils/filter.utils';
import { FilterTextField } from './FilterTextField';

interface RangeDraft {
  from: string;
  to: string;
}

interface RangeFilterFieldsProps {
  type: HTMLInputTypeAttribute;
  label: string;
  value: FilterValue | undefined;
  onChange: (value: FilterValue | undefined) => void;
  /** Convierte el texto de cada extremo; `null` significa sin límite. */
  parse: (text: string) => string | number | null;
  debounceMs?: number;
  fromPlaceholder?: string;
  toPlaceholder?: string;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
  direction: 'row' | 'column';
}

/** Par de campos "desde / hasta" que comparten los filtros de rango numérico y de fechas. */
export function RangeFilterFields({
  type,
  label,
  value,
  onChange,
  parse,
  debounceMs,
  fromPlaceholder,
  toPlaceholder,
  inputProps,
  direction,
}: RangeFilterFieldsProps) {
  const range = isRangeValue(value) ? value : { from: null, to: null };

  const { draft, setDraft, commit } = useDebouncedDraft<RangeDraft>({
    value: { from: String(range.from ?? ''), to: String(range.to ?? '') },
    onCommit: ({ from, to }) => onChange({ from: parse(from), to: parse(to) }),
    delayMs: debounceMs,
    isEqual: (a, b) => parse(a.from) === parse(b.from) && parse(a.to) === parse(b.to),
  });

  const renderField = (side: keyof RangeDraft, sideLabel: string, placeholder?: string) => (
    <FilterTextField
      type={type}
      label={`${label} ${sideLabel}`}
      value={draft[side]}
      placeholder={placeholder}
      inputProps={inputProps}
      onChange={(text) => setDraft({ ...draft, [side]: text })}
      onClear={() => commit({ ...draft, [side]: '' })}
      onSubmit={() => commit(draft)}
    />
  );

  return (
    <Stack sx={{ flexDirection: direction, gap: 0.5 }}>
      {renderField('from', 'desde', fromPlaceholder)}
      {renderField('to', 'hasta', toPlaceholder)}
    </Stack>
  );
}
