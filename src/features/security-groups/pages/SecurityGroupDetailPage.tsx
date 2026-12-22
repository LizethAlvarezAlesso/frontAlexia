import { useState } from 'react';
import ArrowBack from '@mui/icons-material/ArrowBack';
import GppGoodOutlined from '@mui/icons-material/GppGoodOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { Theme } from '@mui/material/styles';
import { Link as RouterLink, useParams, useSearchParams } from 'react-router';
import { fadeIn } from '@shared/theme';
import { EmptyState, EntityDetailHeader, ErrorState, LoadingState, ModulePageLayout, StatusChip, useNotify } from '@shared/ui';
import { GroupAdminsPanel } from '../components/GroupAdminsPanel';
import { AuthorizedCatalog } from '../components/authorized-catalog/AuthorizedCatalog';
import { GroupFormDialog } from '../components/GroupFormDialog';
import { GroupMembersPanel } from '../components/GroupMembersPanel';
import { GroupSectionCards, SecurityGroupInfo } from '../components/detail/SecurityGroupOverview';
import { ENABLED_GROUP_TABS, GROUP_STATUSES, GROUP_TABS, SECURITY_GROUPS_ROUTE, type GroupTab } from '../constants';
import { useUpdateGroup } from '../hooks/useSecurityGroupMutations';
import { useSecurityGroup } from '../hooks/useSecurityGroups';
import type { GroupFormValues } from '../schemas/securityGroup.schema';

const TABS = GROUP_TABS.filter((tab) => ENABLED_GROUP_TABS.includes(tab.id));
const TAB_IDS = TABS.map((tab) => tab.id);

/** Entrada discreta de la sección al cambiar de tarjeta (el Theme la anula con reduced-motion). */
const sectionEnter = (theme: Theme) => ({
  animation: `${fadeIn} ${theme.alexia.motion.duration.module}ms ${theme.alexia.motion.easing.out}`,
});
const isTab = (value: string | null): value is GroupTab => TABS.some((tab) => tab.id === value);

/** Un grupo con sus pestañas. La pestaña vive en la URL (`?tab=members`) para poder enlazarla. */
export default function SecurityGroupDetailPage() {
  const notify = useNotify();
  const { groupId: rawId } = useParams();
  const groupId = Number(rawId);
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab: GroupTab = isTab(requested) ? requested : 'overview';
  const [editing, setEditing] = useState(false);

  const group = useSecurityGroup(Number.isInteger(groupId) ? groupId : 0);
  const updateGroup = useUpdateGroup();

  const back = (
    <Button component={RouterLink} to={SECURITY_GROUPS_ROUTE} variant="text" startIcon={<ArrowBack />}>
      Grupos de seguridad
    </Button>
  );

  if (!Number.isInteger(groupId) || groupId <= 0) {
    return (
      <ModulePageLayout title="Grupo de seguridad" actions={back}>
        <EmptyState title="El grupo no existe" description="Revisa el enlace o vuelve a la lista de grupos." />
      </ModulePageLayout>
    );
  }
  if (group.isLoading) return <LoadingState />;
  if (group.error || !group.data) {
    return (
      <ModulePageLayout title="Grupo de seguridad" actions={back}>
        <ErrorState error={group.error} onRetry={() => void group.refetch()} />
      </ModulePageLayout>
    );
  }

  const current = group.data;
  const closeEdit = () => {
    updateGroup.reset();
    setEditing(false);
  };
  const handleSave = (values: GroupFormValues) =>
    updateGroup.mutate(
      {
        groupId: current.id,
        changes: { name: values.name, description: values.description.trim() === '' ? null : values.description.trim() },
      },
      {
        onSuccess: () => {
          notify('Grupo actualizado');
          closeEdit();
        },
      },
    );

  const goTo = (value: GroupTab) => setParams({ tab: value }, { replace: true });

  return (
    <Box>
      <EntityDetailHeader
        title={current.name}
        description={current.description}
        identifier={current.code}
        icon={<GppGoodOutlined />}
        status={<StatusChip {...GROUP_STATUSES[current.isActive ? 'active' : 'inactive']} variant="soft" />}
        actions={
          <>
            {back}
            {current.capabilities.canManage && (
              <Button startIcon={<EditOutlined />} onClick={() => setEditing(true)}>
                Editar
              </Button>
            )}
          </>
        }
      />
      <Stack sx={{ gap: 2 }}>
        <GroupSectionCards group={current} sections={TAB_IDS} current={tab} onNavigate={goTo} />
        <Box key={tab} sx={sectionEnter}>
          {tab === 'overview' && <SecurityGroupInfo group={current} />}
          {tab === 'members' && <GroupMembersPanel group={current} />}
          {tab === 'admins' && <GroupAdminsPanel group={current} />}
          {tab === 'permissions' && <AuthorizedCatalog group={current} />}
        </Box>
      </Stack>

      <GroupFormDialog
        open={editing}
        group={current}
        saving={updateGroup.isPending}
        error={updateGroup.error}
        onClose={closeEdit}
        onSubmit={handleSave}
      />
    </Box>
  );
}
