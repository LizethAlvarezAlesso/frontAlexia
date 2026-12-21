import { useEffect } from 'react';
import { useAuth, usePermissions } from '@features/auth';
import { AI_ASSISTANT_PERMISSIONS } from '../constants';
import { assistantController } from '../store/assistant.controller';

/**
 * Qué puede hacer la persona con Alexia AI. Ocultar o deshabilitar es experiencia: el servicio
 * vuelve a autorizar cada solicitud.
 */
export function useAssistantAccess() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const canAccess = user !== null && can(AI_ASSISTANT_PERMISSIONS.access);
  const canChat = canAccess && can(AI_ASSISTANT_PERMISSIONS.chat);
  return { canAccess, canChat, userId: user?.id ?? null };
}

/**
 * Limpia la conversación al cerrar sesión, cambiar de cuenta o perder el acceso: nunca queda a la
 * vista de otra persona. Se usa una sola vez, donde se monta el asistente.
 */
export function useAssistantSessionGuard() {
  const { canAccess, canChat, userId } = useAssistantAccess();

  // La conversación pertenece a una cuenta: si cambia (o no hay sesión), se borra.
  useEffect(() => {
    assistantController.claim(userId);
  }, [userId]);

  // Salir del área autenticada (p. ej. al cerrar sesión) desmonta el layout: no queda nada en memoria.
  useEffect(() => () => assistantController.reset(), []);

  useEffect(() => {
    if (!canAccess) assistantController.reset();
    // Sin permiso de consulta, lo que esté en curso se detiene; la conversación queda de solo lectura.
    else if (!canChat) assistantController.cancel();
  }, [canAccess, canChat]);

  return { canAccess, canChat };
}
