export interface Pedido {
  pedidoId?: number;
  cliente: string;
  producto: string;
  cantidad: number;
  estado?: string;
  tipoError?: string;
  intentos?: number;
  ultimoError?: string;
  messageId?: string;
  fechaCreacion?: number;
  fechaActualizacion?: number;
}

export interface Evento {
  id: number;
  fecha: number;
  tipo: string;
  mensaje: string;
  datos?: Record<string, unknown>;
}

export interface TopicoKafka {
  nombre: string;
  cantidadParticiones: number;
  particiones: {
    particion: number;
    lider: number;
    replicas: number[];
    isr: number[];
  }[];
}

export interface GrupoKafka {
  grupo: string;
  estado: string;
  simple: boolean;
}

export interface DetalleGrupo {
  grupo: string;
  estado: string;
  cantidadMiembros: number;
  lagTotal: number;
  miembros: { memberId: string; clientId: string; host: string; particiones: string[] }[];
  particiones: {
    topico: string;
    particion: number;
    currentOffset: number;
    logEndOffset: number;
    lag: number;
  }[];
}
