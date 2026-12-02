export type AcaoIrrigacao = 'ON' | 'OFF';

export type StatusComando =
    | 'AGUARDANDO_CONFIRMACAO'
    | 'CONFIRMADO'
    | 'RECUSADO'
    | 'SEM_CONFIRMACAO'
    | 'ENVIO_INCERTO'
    | 'SESSAO_ENCERRADA';

export interface ComandoIrrigacao {
    dispositivoId: string;
    sessao: string;
    seq: number;
    acao: AcaoIrrigacao;
    solicitadoEm: string;
    status: StatusComando;
    bombaLigada: boolean | null;
    motivo: string | null;
}