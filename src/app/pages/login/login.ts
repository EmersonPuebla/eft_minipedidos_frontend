import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { KeycloakService } from '../../auth/keycloak.service';

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginPage implements OnInit {
  private readonly auth = inject(KeycloakService);
  private readonly router = inject(Router);

  protected readonly autenticado = signal(false);
  protected readonly cargando = signal(true);
  protected readonly mostrarBoton = signal(false);

  async ngOnInit(): Promise<void> {
    await this.auth.init();

    if (this.auth.autenticado()) {
      await this.router.navigate(['/p3']);
      return;
    }

    // Si Keycloak no redirige por algun motivo, aparece el boton de respaldo.
    setTimeout(() => this.mostrarBoton.set(true), 3500);
    await this.ingresar();
  }

  async ingresar(): Promise<void> {
    this.cargando.set(true);
    this.mostrarBoton.set(false);
    await new Promise((resolve) => setTimeout(resolve, 500));

    try {
      await this.auth.login();
    } catch {
      this.cargando.set(false);
      this.mostrarBoton.set(true);
    }
  }
}
