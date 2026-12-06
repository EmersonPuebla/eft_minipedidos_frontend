import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KeycloakService } from '../../auth/keycloak.service';

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginPage {
  private readonly auth = inject(KeycloakService);
  protected readonly autenticado = signal(this.auth.autenticado());
  protected readonly usuario = signal(this.auth.usuario());
  protected readonly cargando = signal(false);

  async ingresar(): Promise<void> {
    this.cargando.set(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    try {
      await this.auth.login();
    } finally {
      this.cargando.set(false);
    }
  }
}
