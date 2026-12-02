import api from './api';

import type { Alerta } from '../types/alerta';

function texto(valor: unknown): string | null {

    return typeof valor === 'string'
        ? valor
        : null;
}

export const alertaService = {

    async listar(usuarioId: number): Promise<Alerta[]> {

        const response = await api.get<Record<string, unknown>[]>(
            `/usuarios/${usuarioId}/alertas`
        );

        if (!Array.isArray(response.data)) {
            throw new Error('Formato inválido da lista de alertas.');
        }

        return response.data.map(item => {

            if (typeof item.id !== 'number') {
                throw new Error('Identificador de alerta inválido.');
            }

            const tipo = texto(item.tipo) ?? 'DESCONHECIDO';

            const lidoEm = texto(item.lidoEm);

            return {

                id: item.id,

                plantaId: typeof item.plantaId === 'number'
                    ? item.plantaId
                    : null,

                nomePlanta:
                    texto(item.nomePlanta) ??
                    texto(item.plantaNome),

                tipo,

                titulo: texto(item.titulo) ??
                    (
                        tipo === 'BAIXA_UMIDADE'
                            ? 'Baixa umidade do solo'
                            : 'Alerta da planta'
                    ),

                mensagem:
                    texto(item.mensagem) ??
                    texto(item.descricao) ??
                    'Consulte o estado de monitoramento da planta.',

                criadoEm:
                    texto(item.criadoEm) ??
                    texto(item.dataHora) ??
                    texto(item.geradoEm),

                lidoEm,

                lido: lidoEm !== null || item.lido === true,
            };
        });
    },

    async marcarComoLido(
        usuarioId: number,
        alertaId: number
    ): Promise<void> {

        await api.put(
            `/usuarios/${usuarioId}/alertas/${alertaId}/lido`
        );
    },
};