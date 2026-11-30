import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KeycloakService } from '../../auth/keycloak.service';
import { Evento, Pedido } from '../../models';
import { PedidosService } from '../../services/pedidos.service';

@Component({
  selector: 'app-panel',
  imports: [FormsModule, DatePipe, RouterLink],
  templateUrl: './panel.html',
  styleUrl: './panel.css'
})
export class PanelPage implements OnInit, OnDestroy {
  private readonly pedidosService = inject(PedidosService);
  private readonly auth = inject(KeycloakService);
  private stream?: EventSource;

  protected readonly usuario = signal(this.auth.usuario());
  protected readonly esAdmin = signal(this.auth.esAdmin());
  protected readonly pedidos = signal<Pedido[]>([]);
  protected readonly eventos = signal<Evento[]>([]);
  protected readonly dbPedidos = signal<Pedido[]>([]);
  protected readonly metricas = signal<Record<string, unknown> | null>(null);
  protected readonly mensaje = signal('');
  protected readonly error = signal(false);
  protected readonly cargando = signal(false);

  protected nuevo: Pedido = { cliente: '', producto: '', cantidad: 1 };
  protected tipoError = 'temporal';
  protected clienteSimulacion = 'TEMPORAL';

  ngOnInit(): void {
    this.cargar();
    this.cargarDb();
    this.cargarMetricas();
    this.conectarEventos();
  }

  ngOnDestroy(): void {
    this.stream?.close();
  }

  protected cargar(): void {
    this.pedidosService.listar().subscribe({
      next: pedidos => this.pedidos.set(pedidos),
      error: err => this.mostrarError(err)
    });
  }

  protected cargarDb(): void {
    this.pedidosService.listarDb().subscribe({
      next: pedidos => this.dbPedidos.set(pedidos),
      error: () => this.dbPedidos.set([])
    });
  }

  protected cargarMetricas(): void {
    this.pedidosService.metricas().subscribe({
      next: datos => this.metricas.set(datos),
      error: err => this.mostrarError(err)
    });
  }

  protected actualizar(): void {
    this.cargar();
    this.cargarMetricas();
    this.cargarDb();
  }

  protected crear(): void {
    if (!this.nuevo.cliente.trim() || !this.nuevo.producto.trim()) {
      this.mostrarMensaje('Completa cliente y producto.', true);
      return;
    }
    this.cargando.set(true);
    this.pedidosService.crear(this.nuevo).subscribe({
      next: respuesta => {
        this.mostrarMensaje(`Pedido #${respuesta['pedidoId']} publicado en RabbitMQ y Kafka.`);
        this.nuevo = { cliente: '', producto: '', cantidad: 1 };
        this.cargar();
        this.cargarMetricas();
        this.cargarDb();
      },
      error: err => this.mostrarError(err),
      complete: () => this.cargando.set(false)
    });
  }

  protected simular(): void {
    this.cargando.set(true);
    this.pedidosService.simular(this.clienteSimulacion, this.tipoError).subscribe({
      next: respuesta => {
        this.mostrarMensaje(`Simulación enviada: pedido #${respuesta['pedidoId']} (${this.tipoError}).`);
        this.cargar();
        this.cargarMetricas();
      },
      error: err => this.mostrarError(err),
      complete: () => this.cargando.set(false)
    });
  }

  protected eliminarDb(id?: number): void {
    if (id === undefined) {
      return;
    }
    this.pedidosService.eliminarDb(id).subscribe({
      next: () => {
        this.mostrarMensaje(`Pedido #${id} eliminado de PostgreSQL.`);
        this.cargarDb();
      },
      error: err => this.mostrarError(err)
    });
  }

  protected consultarDlq(): void {
    this.pedidosService.dlq().subscribe({
      next: datos => this.mostrarMensaje(
        `DLQ: ${datos['total'] ?? 0} mensaje(s) sin entregar.`
      ),
      error: err => this.mostrarError(err)
    });
  }

  protected salir(): void {
    void this.auth.logout();
  }

  private conectarEventos(): void {
    this.stream = new EventSource('/api/eventos/stream');
    this.stream.addEventListener('evento', (evento: MessageEvent) => {
      try {
        const dato = JSON.parse(evento.data) as Evento;
        this.eventos.update(actuales => [dato, ...actuales].slice(0, 40));
      } catch {
        // Se ignora un evento malformado; el stream sigue activo.
      }
    });
  }

  private mostrarMensaje(texto: string, esError = false): void {
    this.mensaje.set(texto);
    this.error.set(esError);
  }

  private mostrarError(err: unknown): void {
    const detalle = (err as { error?: { mensaje?: string; error?: string } })?.error;
    this.mostrarMensaje(
      detalle?.mensaje ?? detalle?.error ?? 'No fue posible completar la operación.',
      true
    );
    this.cargando.set(false);
  }
}
