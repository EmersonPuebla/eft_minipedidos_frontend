import { Component, inject } from '@angular/core';
import { KeycloakService } from '../../auth/keycloak.service';

@Component({
  selector: 'app-logout',
  template: ''
})
export class LogoutPage {
  constructor() {
    void inject(KeycloakService).logout();
  }
}
