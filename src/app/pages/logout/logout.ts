import { Component, inject } from '@angular/core';
import { KeycloakService } from '../../auth/keycloak.service';

@Component({
  selector: 'app-logout',
  templateUrl: './logout.html',
  styleUrl: './logout.css'
})
export class LogoutPage {
  constructor() {
    const auth = inject(KeycloakService);
    setTimeout(() => void auth.logout(), 1200);
  }
}
