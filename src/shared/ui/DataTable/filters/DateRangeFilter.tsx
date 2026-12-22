import type { DateRangeFilterConfig } from '../types/dataTable.types';
import type { FilterControlProps } from './filterControl.types';
import { RangeFilterFields } from './RangeFilterFields';

const parseDay = (text: string) => text || null;

export function DateRangeFilter<T>({ config, ...field }: FilterControlProps<DateRangeFilterConfig<T>>) {
  return (
    <RangeFilterFields
      {...field}
      type="date"
      direction="column"
      parse={parseDay}
      debounceMs={config.debounceMs}
      inputProps={{ min: config.min, max: config.max }}
    />
  );
}
