import { Component, inject } from '@angular/core';
import { KeycloakService } from '../../auth/keycloak.service';

@Component({
  selector: 'app-p3',
  templateUrl: './p3.html',
  styleUrl: './p3.css'
})
export class P3Page {
  private readonly auth = inject(KeycloakService);
  protected readonly puedeRabbit = this.auth.puedeRabbit();
}
