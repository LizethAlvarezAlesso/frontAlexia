import { useQuery } from '@tanstack/react-query';
import { applicationsApi } from '../api/applications.api';
import { applicationsQueryKeys } from '../query-keys';

export const useApplications = () =>
  useQuery({ queryKey: applicationsQueryKeys.lists(), queryFn: () => applicationsApi.list() });
