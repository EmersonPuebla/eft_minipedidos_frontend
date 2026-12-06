import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DetalleGrupo, GrupoKafka, TopicoKafka } from '../models';

@Injectable({ providedIn: 'root' })
export class KafkaService {
  private readonly http = inject(HttpClient);
  private readonly base = (window as unknown as { __API_BASE__?: string }).__API_BASE__ || '';
  private readonly api = `${this.base}/api/admin/kafka`;

  estado(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.api}/estado`);
  }

  listarTopicos(): Observable<string[]> {
    return this.http.get<string[]>(`${this.api}/topicos`);
  }

  consultarTopico(nombre: string): Observable<TopicoKafka> {
    return this.http.get<TopicoKafka>(`${this.api}/topicos/${encodeURIComponent(nombre)}`);
  }

  configuracion(nombre: string): Observable<Record<string, string>> {
    return this.http.get<Record<string, string>>(
      `${this.api}/topicos/${encodeURIComponent(nombre)}/configuracion`
    );
  }

  crearTopico(nombre: string, particiones: number, replicas: number):
    Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(`${this.api}/topicos`, {
      nombre,
      particiones,
      replicas
    });
  }

  eliminarTopico(nombre: string): Observable<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>(
      `${this.api}/topicos/${encodeURIComponent(nombre)}`
    );
  }

  modificarRetencion(nombre: string, dias: number): Observable<Record<string, unknown>> {
    return this.http.put<Record<string, unknown>>(
      `${this.api}/topicos/${encodeURIComponent(nombre)}/retencion`,
      { dias }
    );
  }

  listarGrupos(): Observable<GrupoKafka[]> {
    return this.http.get<GrupoKafka[]>(`${this.api}/grupos`);
  }

  detalleGrupo(grupo: string): Observable<DetalleGrupo> {
    return this.http.get<DetalleGrupo>(
      `${this.api}/grupos/${encodeURIComponent(grupo)}`
    );
  }

  brokers(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.api}/brokers`);
  }
}
