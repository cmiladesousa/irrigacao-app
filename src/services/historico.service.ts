import api from './api';

import type {
    LeituraUmidade,
    RegistroIrrigacao,
} from '../types/historico';

function endpoint(usuarioId: number, plantaId: number) {
    return `/usuarios/${usuarioId}/plantas/${plantaId}`;
}

function obterData(
    dados: Record<string, unknown>,
    campos: string[]
): string | null {

    for (const campo of campos) {

        const valor = dados[campo];

        if (
            typeof valor === 'string' &&
            Number.isFinite(Date.parse(valor))
        ) {
            return valor;
        }
    }

    return null;
}

export const historicoService = {

    async listarUmidade(
        usuarioId: number,
        plantaId: number
    ): Promise<LeituraUmidade[]> {

        const response = await api.get<Record<string, unknown>[]>(
            `${endpoint(usuarioId, plantaId)}/historico`
        );

        if (!Array.isArray(response.data)) {
            throw new Error('Formato inválido do histórico de umidade.');
        }

        return response.data.map(item => {

            const dataHora = obterData(item, [
                'dataHora',
                'registradaEm',
                'registradoEm',
                'timestamp',
                'recebidoEm',
            ]);

            if (!dataHora) {

                throw new Error(
                    'Campo de data da leitura não identificado. ' +
                    `Campos recebidos: ${Object.keys(item).join(', ')}`
                );
            }

            if (
                typeof item.umidade !== 'number' ||
                !Number.isFinite(item.umidade) ||
                item.umidade < 0 ||
                item.umidade > 100
            ) {
                throw new Error('Leitura de umidade inválida.');
            }

            return {
                id: typeof item.id === 'number'
                    ? item.id
                    : undefined,

                umidade: item.umidade,

                bruto: typeof item.bruto === 'number'
                    ? item.bruto
                    : undefined,

                dataHora,
            };
        });
    },

    async listarIrrigacoes(
        usuarioId: number,
        plantaId: number
    ): Promise<RegistroIrrigacao[]> {

        const response = await api.get<Record<string, unknown>[]>(
            `${endpoint(usuarioId, plantaId)}/irrigacoes`
        );

        if (!Array.isArray(response.data)) {
            throw new Error('Formato inválido do histórico de irrigação.');
        }

        return response.data.map(item => {

            if (
                item.tipo !== 'MANUAL' &&
                item.tipo !== 'AUTOMATICA'
            ) {
                throw new Error('Tipo de irrigação desconhecido.');
            }

            return {

                id: typeof item.id === 'number'
                    ? item.id
                    : undefined,

                tipo: item.tipo,

                status: typeof item.status === 'string'
                    ? item.status
                    : 'DESCONHECIDO',

                solicitadoEm: obterData(item, [
                    'solicitadoEm',
                    'dataHora',
                    'criadoEm',
                ]),

                inicioEm: obterData(item, [
                    'inicioEm',
                    'iniciadoEm',
                    'inicio',
                ]),

                fimEm: obterData(item, [
                    'fimEm',
                    'finalizadoEm',
                    'encerradoEm',
                    'fim',
                ]),

                duracaoMs: typeof item.duracaoMs === 'number'
                    ? item.duracaoMs
                    : null,

                motivo: typeof item.motivo === 'string'
                    ? item.motivo
                    : null,
            };
        });
    },
};