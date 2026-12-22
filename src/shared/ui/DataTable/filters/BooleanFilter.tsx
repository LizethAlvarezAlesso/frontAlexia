import type { BooleanFilterConfig } from '../types/dataTable.types';
import { getBooleanOptions } from '../utils/filter.utils';
import type { FilterControlProps } from './filterControl.types';
import { SelectFilter } from './SelectFilter';

export function BooleanFilter<T>({ config, ...field }: FilterControlProps<BooleanFilterConfig<T>>) {
  return <SelectFilter {...field} config={{ options: getBooleanOptions(config), placeholder: config.placeholder }} />;
}
