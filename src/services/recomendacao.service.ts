import api from './api';

import type {
    Coordenadas,
    Recomendacao,
    Clima,
} from '../types/recomendacao';

function endpoint(usuarioId: number, plantaId: number) {

    return `/usuarios/${usuarioId}/plantas/${plantaId}`;
}

function texto(valor: unknown): string | null {

    return typeof valor === 'string' ? valor : null;
}

function numero(...valores: unknown[]): number | null {

    for (const valor of valores) {

        if (
            typeof valor === 'number' &&
            Number.isFinite(valor)
        ) {
            return valor;
        }
    }

    return null;
}

function normalizarRecomendacoes(
    valor: unknown
): Recomendacao[] {

    if (!Array.isArray(valor)) {

        throw new Error(
            'Formato de recomendações não reconhecido.'
        );
    }

    return valor.map(item => {

        if (typeof item === 'string') {

            return {
                titulo: 'Orientação de cuidado',
                mensagem: item,
            };
        }

        if (item && typeof item === 'object') {

            const dados = item as Record<string, unknown>;

            const mensagem =
                texto(dados.mensagem) ??
                texto(dados.descricao) ??
                texto(dados.texto);

            if (mensagem) {

                return {

                    titulo:
                        texto(dados.titulo) ??
                        'Orientação de cuidado',

                    mensagem,
                };
            }
        }

        throw new Error(
            'Formato de recomendação não reconhecido.'
        );
    });
}

export const recomendacaoService = {

    async listar(
        usuarioId: number,
        plantaId: number,
        coordenadas?: Coordenadas
    ): Promise<Recomendacao[]> {

        const response = await api.get<Record<string, unknown>>(

            `${endpoint(usuarioId, plantaId)}/recomendacoes`,

            {
                params: coordenadas,
            }
        );

        return normalizarRecomendacoes(
            response.data.recomendacoes
        );
    },

    async consultarClima(
        usuarioId: number,
        plantaId: number,
        coordenadas?: Coordenadas
    ): Promise<Clima> {

        const response = await api.get<Record<string, unknown>>(

            `${endpoint(usuarioId, plantaId)}/clima`,

            {
                params: coordenadas,
            }
        );

        const dados = response.data;

        return {

            disponivel: dados.disponivel === true,

            temperaturaMaxima: numero(

                dados.temperaturaMaxima,
                dados.temperaturaMaximaC,
                dados.temperaturaMaximaHoje
            ),

            probabilidadeChuva: numero(

                dados.probabilidadeChuva,
                dados.probabilidadeChuvaMaxima,
                dados.probabilidadeChuvaPercentual,
                dados.probabilidadeChuvaMaxPct
            ),

            mensagem:
                texto(dados.mensagem) ??
                texto(dados.motivo),

            alertas: Array.isArray(dados.alertas)

                ? normalizarRecomendacoes(dados.alertas)

                : [],
        };
    },
};