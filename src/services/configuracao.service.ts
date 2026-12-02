import api from './api';

import type {
    EstadoMonitoramento,
    ConfiguracaoAutomatica,
} from '../types/configuracao';

function endpoint(usuarioId: number, plantaId: number) {
    return `/usuarios/${usuarioId}/plantas/${plantaId}`;
}

export const configuracaoService = {

    async consultarMonitoramento(
        usuarioId: number,
        plantaId: number
    ): Promise<EstadoMonitoramento> {

        const response = await api.get<EstadoMonitoramento>(
            `${endpoint(usuarioId, plantaId)}/monitoramento`
        );

        return response.data;
    },

    async sincronizar(
        usuarioId: number,
        plantaId: number
    ): Promise<void> {

        await api.post(
            `${endpoint(usuarioId, plantaId)}/monitoramento/sincronizar`
        );
    },

    async consultarAutomatico(
        usuarioId: number,
        plantaId: number
    ): Promise<ConfiguracaoAutomatica> {

        const response = await api.get<ConfiguracaoAutomatica>(
            `${endpoint(usuarioId, plantaId)}/automatico`
        );

        return response.data;
    },

    async atualizarAutomatico(
        usuarioId: number,
        plantaId: number,
        habilitado: boolean
    ): Promise<void> {

        await api.put(
            `${endpoint(usuarioId, plantaId)}/automatico`,
            { habilitado }
        );
    },
};