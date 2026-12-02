export interface LeituraUmidade {
    id?: number;
    dispositivoId?: string;

    umidade: number;
    bruto?: number;

    dataHora: string;
}

export interface RegistroIrrigacao {
    id?: number;

    dispositivoId?: string;

    tipo: 'MANUAL' | 'AUTOMATICA';

    status: string;

    solicitadoEm?: string | null;

    inicioEm?: string | null;
    fimEm?: string | null;

    duracaoMs?: number | null;

    motivo?: string | null;
}

export type PeriodoHistorico =
    | '24H'
    | '7D'
    | '30D'
    | 'TODOS';