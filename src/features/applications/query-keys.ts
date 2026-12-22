export const applicationsQueryKeys = {
  all: ['applications'] as const,
  lists: () => [...applicationsQueryKeys.all, 'list'] as const,
};
