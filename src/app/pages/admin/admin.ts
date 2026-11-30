import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KeycloakService } from '../../auth/keycloak.service';
import { DetalleGrupo, GrupoKafka } from '../../models';
import { KafkaService } from '../../services/kafka.service';

@Component({
  selector: 'app-admin',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminPage implements OnInit {
  private readonly kafka = inject(KafkaService);
  private readonly auth = inject(KeycloakService);

  protected readonly usuario = signal(this.auth.usuario());
  protected readonly topicos = signal<string[]>([]);
  protected readonly grupos = signal<GrupoKafka[]>([]);
  protected readonly brokers = signal<Record<string, unknown> | null>(null);
  protected readonly detalle = signal<DetalleGrupo | null>(null);
  protected readonly mensaje = signal('');
  protected readonly error = signal(false);

  protected nombre = 'pedidos-prueba';
  protected particiones = 3;
  protected replicas = 1;
  protected dias = 7;
  protected grupo = 'minipedidos-kafka-consumidores';

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.kafka.listarTopicos().subscribe({
      next: topicos => this.topicos.set(topicos),
      error: err => this.mostrarError(err)
    });
    this.kafka.listarGrupos().subscribe({
      next: grupos => this.grupos.set(grupos),
      error: () => this.grupos.set([])
    });
  }

  protected crear(): void {
    this.kafka.crearTopico(this.nombre.trim(), this.particiones, this.replicas).subscribe({
      next: datos => {
        this.ok(`Tópico ${datos['nombre']} creado (${datos['particiones']} particiones).`);
        this.cargar();
      },
      error: err => this.mostrarError(err)
    });
  }

  protected consultar(): void {
    this.kafka.consultarTopico(this.nombre.trim()).subscribe({
      next: datos => this.ok(JSON.stringify(datos, null, 2)),
      error: err => this.mostrarError(err)
    });
  }

  protected configuracion(): void {
    this.kafka.configuracion(this.nombre.trim()).subscribe({
      next: datos => this.ok(JSON.stringify(datos, null, 2)),
      error: err => this.mostrarError(err)
    });
  }

  protected aplicarRetencion(): void {
    this.kafka.modificarRetencion(this.nombre.trim(), this.dias).subscribe({
      next: datos => {
        this.ok(`Retención de ${datos['nombre']} actualizada a ${datos['retencionDias']} días.`);
        this.cargar();
      },
      error: err => this.mostrarError(err)
    });
  }

  protected eliminar(): void {
    if (!window.confirm(`¿Eliminar el tópico ${this.nombre}?`)) {
      return;
    }
    this.kafka.eliminarTopico(this.nombre.trim()).subscribe({
      next: () => {
        this.ok(`Tópico ${this.nombre} eliminado.`);
        this.cargar();
      },
      error: err => this.mostrarError(err)
    });
  }

  protected verGrupo(): void {
    this.kafka.detalleGrupo(this.grupo.trim()).subscribe({
      next: datos => {
        this.detalle.set(datos);
        this.ok(`Grupo ${datos.grupo}: lag total ${datos.lagTotal}.`);
      },
      error: err => this.mostrarError(err)
    });
  }

  protected seleccionarGrupo(grupo: string): void {
    this.grupo = grupo;
    this.verGrupo();
  }

  protected verBrokers(): void {
    this.kafka.brokers().subscribe({
      next: datos => {
        this.brokers.set(datos);
        this.ok(JSON.stringify(datos, null, 2));
      },
      error: err => this.mostrarError(err)
    });
  }

  protected salir(): void {
    void this.auth.logout();
  }

  private ok(texto: string): void {
    this.mensaje.set(texto);
    this.error.set(false);
  }

  private mostrarError(err: unknown): void {
    const detalle = (err as { error?: { error?: string } })?.error;
    this.mensaje.set(detalle?.error ?? 'No fue posible completar la operación en Kafka.');
    this.error.set(true);
  }
}
