export interface Dispositivo {
    id?: number;
    identificador: string;
    usuarioId?: number;
    plantaId?: number | null;
}

export interface DispositivoRequest {
    identificador: string;
}

export interface EstadoDispositivo {
    dispositivoId: string;
    online: boolean;
    bombaLigada: boolean | null;

    sessao: string;

    seq: number;
    seqInicio: number;

    motivo: string;
    duracaoMs: number;
    intervaloSegundos: number;

    ultimoContato: string;
}