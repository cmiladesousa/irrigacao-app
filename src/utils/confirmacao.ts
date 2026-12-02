import type {
    ComandoIrrigacao,
    StatusComando,
} from '../types/irrigacao';

import type {
    EstadoDispositivo,
} from '../types/dispositivo';

const mensagens: Record<StatusComando, string> = {

    AGUARDANDO_CONFIRMACAO:
        'Aguardando confirmação do ESP32...',

    CONFIRMADO:
        'Comando confirmado pelo ESP32.',

    RECUSADO:
        'Comando recusado pelo dispositivo.',

    SEM_CONFIRMACAO:
        'Não foi possível confirmar a execução.',

    ENVIO_INCERTO:
        'Não foi possível garantir o envio do comando.',

    SESSAO_ENCERRADA:
        'A sessão anterior do ESP32 foi encerrada.',
};

export function mensagemComando(
    comando: ComandoIrrigacao | null
): string {

    if (!comando) {
        return 'Nenhum comando registrado.';
    }

    return mensagens[comando.status] ??
        'Estado do comando desconhecido.';
}

export function possuiComandoPendente(
    comando: ComandoIrrigacao | null,
    dispositivo: EstadoDispositivo | null
): boolean {

    if (!comando || !dispositivo) {
        return false;
    }

    return (
        comando.sessao === dispositivo.sessao &&
        dispositivo.seq < comando.seq
    );
}