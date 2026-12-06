import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Evento, Pedido } from '../models';

@Injectable({ providedIn: 'root' })
export class PedidosService {
  private readonly http = inject(HttpClient);
  private readonly base = (window as unknown as { __API_BASE__?: string }).__API_BASE__ || '';
  private readonly api = `${this.base}/api`;

  listar(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.api}/pedidos`);
  }

  crear(pedido: Pedido): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(`${this.api}/pedidos`, pedido);
  }

  simular(cliente: string, tipoError: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(`${this.api}/pedidos/simular`, {
      cliente,
      tipoError
    });
  }

  metricas(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.api}/metricas`);
  }

  dlq(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.api}/dlq`);
  }

  eventos(): Observable<Evento[]> {
    return this.http.get<Evento[]>(`${this.api}/eventos`);
  }

  listarDb(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.api}/db/pedidos`);
  }

  eliminarDb(id: number): Observable<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>(`${this.api}/db/pedidos/${id}`);
  }
}
