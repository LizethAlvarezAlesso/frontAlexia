import type { ColumnFilterConfig } from '../types/dataTable.types';
import { BooleanFilter } from './BooleanFilter';
import { DateFilter } from './DateFilter';
import { DateRangeFilter } from './DateRangeFilter';
import type { FilterControlProps } from './filterControl.types';
import { MultiSelectFilter } from './MultiSelectFilter';
import { NumberFilter } from './NumberFilter';
import { NumberRangeFilter } from './NumberRangeFilter';
import { SelectFilter } from './SelectFilter';
import { TextFilter } from './TextFilter';

/** Elige el control según `type`. El `switch` es exhaustivo: un tipo nuevo no compila sin su control. */
export function FilterControl<T>({ config, ...field }: FilterControlProps<ColumnFilterConfig<T>>) {
  switch (config.type) {
    case 'text':
      return <TextFilter {...field} config={config} />;
    case 'number':
      return <NumberFilter {...field} config={config} />;
    case 'numberRange':
      return <NumberRangeFilter {...field} config={config} />;
    case 'select':
      return <SelectFilter {...field} config={config} />;
    case 'multiSelect':
      return <MultiSelectFilter {...field} config={config} />;
    case 'boolean':
      return <BooleanFilter {...field} config={config} />;
    case 'date':
      return <DateFilter {...field} config={config} />;
    case 'dateRange':
      return <DateRangeFilter {...field} config={config} />;
    case 'custom':
      return config.render({
        value: field.value,
        onChange: field.onChange,
        onClear: () => field.onChange(undefined),
      });
    default:
      return config satisfies never;
  }
}
