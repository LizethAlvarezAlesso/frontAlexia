// API pública del design system. Importa siempre desde '@shared/ui'.
export * from './DataTable';
export { EmptyState } from './EmptyState/EmptyState';
export { PageHeader, type PageHeaderProps } from './PageHeader/PageHeader';
export { ModulePageLayout, type ModulePageLayoutProps } from './ModulePageLayout/ModulePageLayout';
export { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs/Breadcrumbs';
export { StatCard, type StatCardProps, type TrendDirection } from './StatCard/StatCard';
export { StatusChip, type StatusChipProps, type StatusTone } from './StatusChip/StatusChip';
export { TagChip, TagList, type TagChipProps, type TagListProps } from './TagChip/TagChip';
export { EntityIdentity, type EntityIdentityProps } from './EntityIdentity/EntityIdentity';
export { ExcelIcon } from './icons/ExcelIcon';
export { DemoDataChip } from './DemoDataChip/DemoDataChip';
export { CheckboxTree, type CheckboxTreeProps, type CheckboxTreeNode } from './CheckboxTree';
export { RowActionsMenu, type RowAction, type RowActionConfirmation } from './RowActionsMenu/RowActionsMenu';
export { ConfirmDialog } from './ConfirmDialog/ConfirmDialog';
export {
  EntityDetailHeader,
  EntityInformationCard,
  EntityQuickActions,
  type EntityDetailHeaderProps,
  type EntityInformationCardProps,
  type EntityQuickAction,
  type EntityQuickActionsProps,
} from './EntityDetail';
export { KeyValueList, type KeyValueItem, type KeyValueListProps } from './KeyValueList/KeyValueList';
export { SideDrawer, type SideDrawerProps } from './SideDrawer/SideDrawer';
export * from './ModuleSelection';
export { SearchField } from './SearchField/SearchField';
export { NotFoundPage } from './NotFoundPage/NotFoundPage';
export { NotificationsProvider, useNotify } from './Notifications/NotificationsProvider';
export { FormTextField, type FormTextFieldProps } from './form/FormTextField';
export { FormPasswordField, type FormPasswordFieldProps } from './form/FormPasswordField';
export { FormCheckbox, type FormCheckboxProps } from './form/FormCheckbox';
export { FormSelect, type SelectOption } from './form/FormSelect';
export { FormMultiSelect, type MultiSelectOption } from './form/FormMultiSelect';
export { LoadingButton, type LoadingButtonProps } from './buttons/LoadingButton';
export { ErrorState, type ErrorStateKind, type ErrorStateProps } from './feedback/ErrorState';
export { LoadingState } from './feedback/LoadingState';
export { PageSkeleton } from './feedback/PageSkeleton';
export { ErrorAlert, type ErrorAlertProps } from './feedback/ErrorAlert';
export { ResultState, type ResultStateProps, type ResultStatus } from './feedback/ResultState';
export { TechBackdrop, type TechBackdropProps } from './branding/TechBackdrop';
export { AlexiaLogo, alexiaLogoFootprintHeight, ALEXIA_LOGO_MIN_WIDTH, type AlexiaLogoProps } from './branding/AlexiaLogo';
