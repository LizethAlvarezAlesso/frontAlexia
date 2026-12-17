import { useEffect, useMemo, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { useForm, useWatch } from 'react-hook-form';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, FormCheckbox, FormSelect, FormTextField } from '@shared/ui';
import { MAX_MODULE_DEPTH } from '../constants';
import { moduleFormDefaults, moduleSchema, type ModuleFormValues } from '../schemas/module.schema';
import type { AppModule } from '../types';
import { isInside, previewRoute, toSlug } from '../utils/module.utils';
import { ModuleIconField } from './ModuleIconField';

const typeOptions = [
  { value: 'PAGE', label: 'Pantalla' },
  { value: 'GROUP', label: 'Módulo padre' },
];

const toFormValues = (module: AppModule): ModuleFormValues => ({
  name: module.name,
  type: module.type,
  // Los selectores trabajan con texto: '' es «sin padre»; la página lo convierte a número.
  parentId: module.parentId === null ? '' : String(module.parentId),
  slug: module.slug,
  icon: module.icon ?? '',
  description: module.description ?? '',
  sortOrder: String(module.sortOrder),
  isVisible: module.isVisible,
  isActive: module.isActive,
});

interface ModuleFormDialogProps {
  open: boolean;
  /** Si viene un módulo, el formulario está en modo edición. */
  module?: AppModule;
  /** Módulos padre existentes. */
  parents: AppModule[];
  parentsLoading?: boolean;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (values: ModuleFormValues) => void;
}

export function ModuleFormDialog({
  open,
  module,
  parents,
  parentsLoading = false,
  saving = false,
  onClose,
  onSubmit,
}: ModuleFormDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getFieldState,
    formState: { isDirty },
  } = useForm<ModuleFormValues>({ resolver: zodResolver(moduleSchema), defaultValues: moduleFormDefaults });
  const discardDialog = useDisclosure();
  const [name, type, parentId, slug] = useWatch({ control, name: ['name', 'type', 'parentId', 'slug'] });
  const isEditing = module !== undefined;
  const isSystem = module?.isSystem ?? false;
  /** Al crear, la ruta se sugiere a partir del nombre hasta que la persona la edita. */
  const suggestSlug = useRef(true);

  useEffect(() => {
    if (!open) return;
    suggestSlug.current = !module;
    reset(module ? toFormValues(module) : moduleFormDefaults);
  }, [open, module, reset]);

  useEffect(() => {
    if (!suggestSlug.current) return;
    if (getFieldState('slug').isDirty) {
      suggestSlug.current = false;
      return;
    }
    setValue('slug', toSlug(name), { shouldValidate: getFieldState('slug').isTouched });
  }, [name, setValue, getFieldState]);

  const parentOptions = useMemo(
    () => [
      { value: '', label: 'Ninguno: primer nivel del menú' },
      ...parents
        // Un módulo no puede ir dentro de sí mismo, y el menú admite tres niveles.
        .filter((parent) => !(module && isInside(parent, module)) && parent.depth < MAX_MODULE_DEPTH)
        .map((parent) => ({ value: String(parent.id), label: `${'— '.repeat(parent.depth - 1)}${parent.name}` })),
    ],
    [parents, module],
  );
  const parent = parents.find((candidate) => String(candidate.id) === parentId);
  const route = previewRoute(parent, slug);
  const routeHelp =
    type === 'GROUP' ? `Sus pantallas quedarán en ${route}/…` : `La pantalla se abrirá en ${route}`;

  const requestClose = () => {
    if (saving) return;
    if (isDirty) discardDialog.open();
    else onClose();
  };

  return (
    <>
      <Dialog open={open} onClose={requestClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogTitle>{isEditing ? `Editar ${module.name}` : 'Nuevo módulo'}</DialogTitle>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              {isSystem && (
                <Alert severity="info">
                  Es un módulo de la plataforma: puedes cambiar su nombre, descripción, icono y orden, pero no
                  su ruta, su módulo padre ni su estado.
                </Alert>
              )}
              <FormTextField control={control} name="name" label="Nombre" autoFocus required />
              <FormSelect
                control={control}
                name="type"
                label="Tipo"
                options={typeOptions}
                disabled={isEditing}
                helperText={
                  isEditing
                    ? 'El tipo no cambia después de crear el módulo.'
                    : type === 'GROUP'
                      ? 'Agrupa otras pantallas en el menú. No tiene pantalla propia.'
                      : 'Una pantalla del sistema: única o dentro de un módulo padre.'
                }
              />
              <FormSelect
                control={control}
                name="parentId"
                label="Módulo padre"
                options={parentOptions}
                disabled={isSystem || parentsLoading}
                helperText={parentsLoading ? 'Cargando módulos padre…' : 'Sin padre, el módulo es único.'}
                slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
              />
              <FormTextField
                control={control}
                name="slug"
                label="Ruta"
                required
                disabled={isSystem}
                helperText={routeHelp}
                slotProps={{ htmlInput: { spellCheck: false, autoCapitalize: 'none' } }}
              />
              <ModuleIconField control={control} />
              <FormTextField control={control} name="description" label="Descripción" multiline minRows={2} />
              <FormTextField
                control={control}
                name="sortOrder"
                label="Orden"
                inputMode="numeric"
                helperText="Posición dentro de su nivel (menor primero). Vacío: al final."
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: { xs: 0, sm: 3 } }}>
                <FormCheckbox control={control} name="isVisible" label="Visible en el menú" disabled={isSystem} />
                <FormCheckbox control={control} name="isActive" label="Activo" disabled={isSystem} />
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={requestClose} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              Guardar
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <ConfirmDialog
        open={discardDialog.isOpen}
        title="Descartar cambios"
        message="Hay cambios sin guardar. Si sales ahora, se perderán."
        confirmLabel="Descartar"
        destructive
        onConfirm={() => {
          discardDialog.close();
          onClose();
        }}
        onClose={discardDialog.close}
      />
    </>
  );
}
