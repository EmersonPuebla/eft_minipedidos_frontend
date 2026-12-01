import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KeycloakService } from '../../auth/keycloak.service';

@Component({
  selector: 'app-p3',
  imports: [RouterLink],
  templateUrl: './p3.html',
  styleUrl: './p3.css'
})
export class P3Page {
  private readonly auth = inject(KeycloakService);
  protected readonly usuario = this.auth.usuario();

  salir(): void {
    void this.auth.logout();
  }
}
