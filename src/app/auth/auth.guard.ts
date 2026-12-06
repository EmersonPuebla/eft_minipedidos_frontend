import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { KeycloakService } from './keycloak.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(KeycloakService);
  const router = inject(Router);
  await auth.init();

  if (auth.autenticado()) {
    return true;
  }

  return router.parseUrl('/login');
};
