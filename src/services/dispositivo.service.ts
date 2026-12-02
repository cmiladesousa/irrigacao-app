import axios from 'axios';
import api from './api';

import type {
    Dispositivo,
    DispositivoRequest,
    EstadoDispositivo,
} from '../types/dispositivo';

export const dispositivoService = {

    async listar(usuarioId: number): Promise<Dispositivo[]> {

        const response = await api.get<Dispositivo[]>(
            `/usuarios/${usuarioId}/dispositivos`
        );

        return response.data;
    },

    async cadastrar(
        usuarioId: number,
        dados: DispositivoRequest
    ): Promise<Dispositivo> {

        const response = await api.post<Dispositivo>(
            `/usuarios/${usuarioId}/dispositivos`,
            dados
        );

        return response.data;
    },

    async consultarEstado(
        identificador: string
    ): Promise<EstadoDispositivo | null> {

        try {

            const response = await api.get<EstadoDispositivo>(
                `/dispositivos/${encodeURIComponent(identificador)}/estado`
            );

            return response.data;

        } catch (error) {

            if (
                axios.isAxiosError(error) &&
                error.response?.status === 404
            ) {
                return null;
            }

            throw error;
        }
    },

    async associar(
        usuarioId: number,
        plantaId: number,
        identificador: string
    ): Promise<void> {

        await api.put(
            `/usuarios/${usuarioId}/plantas/${plantaId}` +
            `/dispositivo/${encodeURIComponent(identificador)}`
        );
    },

    async desvincular(
        usuarioId: number,
        plantaId: number
    ): Promise<void> {

        await api.delete(
            `/usuarios/${usuarioId}/plantas/${plantaId}/dispositivo`
        );
    },
};

export function resolverIdentificador(
    referencia: number | string | null | undefined,
    dispositivos: Dispositivo[]
): string | null {

    if (typeof referencia === 'string') {

        return dispositivos.find(
            dispositivo =>
                dispositivo.identificador === referencia
        )?.identificador ?? null;
    }

    if (typeof referencia === 'number') {

        return dispositivos.find(
            dispositivo => dispositivo.id === referencia
        )?.identificador ?? null;
    }

    return null;
}