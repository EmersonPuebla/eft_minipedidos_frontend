import { Injectable } from '@angular/core';
import Keycloak from 'keycloak-js';

/**
 * Envoltorio minimo de keycloak-js.
 * Por defecto usa el mismo host de la pagina en el puerto 8180; permite
 * sobreescribirlo con window.__KEYCLOAK_URL__ para un dominio o HTTPS.
 */
@Injectable({ providedIn: 'root' })
export class KeycloakService {
  private readonly keycloak = new Keycloak({
    url: (window as unknown as { __KEYCLOAK_URL__?: string }).__KEYCLOAK_URL__
      || `${window.location.protocol}//${window.location.hostname}:8180`,
    realm: 'minipedidos',
    clientId: 'minipedidos-frontend'
  });

  private inicializado = false;

  async init(): Promise<void> {
    if (this.inicializado) {
      return;
    }
    this.inicializado = true;
    try {
      await this.keycloak.init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        checkLoginIframe: false
      });
      this.guardarToken();
      setInterval(() => this.refrescarToken(), 20000);
    } catch {
      // Si Keycloak no responde, la app sigue cargando y muestra /login.
    }
  }

  private guardarToken(): void {
    const token = this.keycloak.token;
    if (token) {
      localStorage.setItem('eft_token', token);
      const usuario = this.keycloak.tokenParsed?.['preferred_username'];
      if (usuario) {
        localStorage.setItem('eft_user', String(usuario));
      }
      localStorage.setItem(
        'eft_keycloak',
        this.tieneRol('KEYCLOAK_ACCESS') ? '1' : '0'
      );
    } else {
      localStorage.removeItem('eft_token');
      localStorage.removeItem('eft_user');
    }
  }

  private async refrescarToken(): Promise<void> {
    if (!this.keycloak.authenticated) {
      return;
    }
    try {
      await this.keycloak.updateToken(30);
      this.guardarToken();
    } catch {
      localStorage.removeItem('eft_token');
    }
  }

  autenticado(): boolean {
    return this.keycloak.authenticated === true;
  }

  token(): string | undefined {
    return this.keycloak.token;
  }

  usuario(): string {
    const datos = this.keycloak.tokenParsed as Record<string, unknown> | undefined;
    return String(datos?.['preferred_username'] ?? 'usuario');
  }

  roles(): string[] {
    const datos = this.keycloak.tokenParsed as Record<string, unknown> | undefined;
    const realm = datos?.['realm_access'] as Record<string, unknown> | undefined;
    const roles = realm?.['roles'];
    return Array.isArray(roles) ? roles.map(String) : [];
  }

  tieneRol(rol: string): boolean {
    return this.roles().includes(rol) || this.roles().includes('ADMIN');
  }

  esAdmin(): boolean {
    return this.roles().includes('ADMIN');
  }

  puedeRabbit(): boolean {
    return this.tieneRol('RABBIT_ACCESS');
  }

  puedeKafka(): boolean {
    return this.tieneRol('KAFKA_ACCESS');
  }

  async login(): Promise<void> {
    await this.keycloak.login({
      redirectUri: window.location.origin + '/panel'
    });
  }

  async logout(): Promise<void> {
    localStorage.removeItem('eft_token');
    localStorage.removeItem('eft_user');
    localStorage.removeItem('eft_keycloak');
    await this.keycloak.logout({
      redirectUri: window.location.origin + '/login'
    });
  }
}
