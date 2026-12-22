import type { NumberRangeFilterConfig } from '../types/dataTable.types';
import { toNumber } from '../utils/value.utils';
import type { FilterControlProps } from './filterControl.types';
import { RangeFilterFields } from './RangeFilterFields';

export function NumberRangeFilter<T>({ config, ...field }: FilterControlProps<NumberRangeFilterConfig<T>>) {
  return (
    <RangeFilterFields
      {...field}
      type="number"
      direction="row"
      parse={toNumber}
      debounceMs={config.debounceMs}
      fromPlaceholder={config.fromPlaceholder ?? 'Mín.'}
      toPlaceholder={config.toPlaceholder ?? 'Máx.'}
      inputProps={{ min: config.min, max: config.max, step: config.step ?? 'any' }}
    />
  );
}
