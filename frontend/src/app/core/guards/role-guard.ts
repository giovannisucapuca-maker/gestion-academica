import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { Rol } from '../models/usuario.model';

// Lógica compartida:
// 1) Sin sesión → al login (guardando a dónde quería ir)
// 2) Con sesión pero sin el rol → página de acceso denegado
function verificarRol(roles: Rol[] | undefined, url: string) {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notificaciones = inject(NotificationService);

  if (!auth.estaAutenticado()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: url } });
  }

  if (!roles || auth.tieneRol(roles)) {
    return true;
  }

  notificaciones.error('No tienes permisos para entrar a esa sección');
  return router.createUrlTree(['/acceso-denegado']);
}

// Para rutas normales (nuevo y editar curso)
export const roleGuard: CanActivateFn = (route, state) => verificarRol(route.data['roles'], state.url);

// Para rutas lazy: si no tienes el rol, el módulo NI SE DESCARGA
export const roleMatchGuard: CanMatchFn = (route, segments) =>
  verificarRol(route.data?.['roles'], '/' + segments.map((s) => s.path).join('/'));