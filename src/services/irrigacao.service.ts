import axios from 'axios';
import api from './api';

import type {
    ComandoIrrigacao,
} from '../types/irrigacao';

function endpoint(identificador: string) {

    return `/irrigacao/${encodeURIComponent(identificador)}`;
}

export const irrigacaoService = {

    async ligar(
        identificador: string
    ): Promise<ComandoIrrigacao> {

        const response = await api.post<ComandoIrrigacao>(
            `${endpoint(identificador)}/ligar`
        );

        return response.data;
    },

    async desligar(
        identificador: string
    ): Promise<ComandoIrrigacao> {

        const response = await api.post<ComandoIrrigacao>(
            `${endpoint(identificador)}/desligar`
        );

        return response.data;
    },

    async consultarComando(
        identificador: string
    ): Promise<ComandoIrrigacao | null> {

        try {

            const response = await api.get<ComandoIrrigacao>(
                `${endpoint(identificador)}/comando`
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
};