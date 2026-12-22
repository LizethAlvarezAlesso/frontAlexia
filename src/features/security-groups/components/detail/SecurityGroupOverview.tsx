import type { ReactNode } from 'react';
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import PolicyOutlined from '@mui/icons-material/PolicyOutlined';
import Box from '@mui/material/Box';
import { formatDate } from '@shared/lib';
import { EntityInformationCard, StatCard } from '@shared/ui';
import type { GroupTab } from '../../constants';
import { useGroupCatalog } from '../../hooks/useSecurityGroups';
import type { SecurityGroup } from '../../types';

type Section = Exclude<GroupTab, 'overview'>;

interface GroupSectionCardsProps {
  group: SecurityGroup;
  /** Secciones disponibles: solo se muestran sus tarjetas. */
  sections: readonly GroupTab[];
  current: GroupTab;
  /** Volver a pulsar la sección abierta regresa a la información general. */
  onNavigate: (tab: GroupTab) => void;
}

/**
 * Navegación del grupo: cada tarjeta resume una sección y la abre. El total del catálogo solo se
 * muestra si ya está en caché (no se pide para contarlo).
 */
export function GroupSectionCards({ group, sections, current, onNavigate }: GroupSectionCardsProps) {
  const cachedCatalog = useGroupCatalog(group.id, false).data;
  const cards: { id: Section; title: string; value?: number; description?: string; icon: ReactNode; action: string }[] = [
    { id: 'members', title: 'Integrantes', value: group.memberCount, icon: <GroupOutlined />, action: 'Consultar integrantes' },
    {
      id: 'admins',
      title: 'Administradores delegados',
      value: group.adminCount,
      icon: <AdminPanelSettingsOutlined />,
      action: 'Consultar administradores',
    },
    {
      id: 'permissions',
      title: 'Catálogo autorizado',
      value: cachedCatalog ? cachedCatalog.roles.length + cachedCatalog.permissions.length : undefined,
      description: cachedCatalog
        ? `${cachedCatalog.roles.length} roles y ${cachedCatalog.permissions.length} permisos`
        : 'Roles y permisos que se pueden delegar',
      icon: <PolicyOutlined />,
      action: 'Consultar catálogo',
    },
  ];
  const visible = cards.filter((card) => sections.includes(card.id));

  return (
    <Box
      component="nav"
      aria-label="Secciones del grupo"
      sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: `repeat(${visible.length}, minmax(0, 1fr))` } }}
    >
      {visible.map((card) => {
        const selected = current === card.id;
        return (
          <StatCard
            key={card.id}
            title={card.title}
            value={card.value}
            description={card.description}
            icon={card.icon}
            selected={selected}
            onClick={() => onNavigate(selected ? 'overview' : card.id)}
            actionLabel={selected ? 'Volver a la información general' : card.action}
          />
        );
      })}
    </Box>
  );
}

/** Datos del grupo, de solo lectura. */
export function SecurityGroupInfo({ group }: { group: SecurityGroup }) {
  return (
    <EntityInformationCard
      title="Información del grupo"
      items={[
        { label: 'Nombre', value: group.name },
        { label: 'Código', value: group.code },
        { label: 'Fecha de creación', value: formatDate(group.createdAt) },
        { label: 'Última modificación', value: formatDate(group.updatedAt) },
        { label: 'Descripción', value: group.description, fullWidth: true },
      ]}
      layout="grid"
    />
  );
}
