import api from './api';

import type {
    Planta,
    PlantaRequest,
    EstadoPlanta,
    PlantaComEstado,
} from '../types/planta';

function endpoint(usuarioId: number) {
    return `/usuarios/${usuarioId}/plantas`;
}

export const plantaService = {

    async listar(usuarioId: number): Promise<Planta[]> {

        const response = await api.get<Planta[]>(
            endpoint(usuarioId)
        );

        return response.data;
    },

    async buscar(
        usuarioId: number,
        plantaId: number
    ): Promise<Planta> {

        const response = await api.get<Planta>(
            `${endpoint(usuarioId)}/${plantaId}`
        );

        return response.data;
    },

    async cadastrar(
        usuarioId: number,
        dados: PlantaRequest
    ): Promise<Planta> {

        const response = await api.post<Planta>(
            endpoint(usuarioId),
            dados
        );

        return response.data;
    },

    async atualizar(
        usuarioId: number,
        plantaId: number,
        dados: PlantaRequest
    ): Promise<Planta> {

        const response = await api.put<Planta>(
            `${endpoint(usuarioId)}/${plantaId}`,
            dados
        );

        return response.data;
    },

    async excluir(
        usuarioId: number,
        plantaId: number
    ): Promise<void> {

        await api.delete(
            `${endpoint(usuarioId)}/${plantaId}`
        );
    },

    async consultarEstado(
        usuarioId: number,
        plantaId: number
    ): Promise<EstadoPlanta> {

        const response = await api.get<EstadoPlanta>(
            `${endpoint(usuarioId)}/${plantaId}/estado`
        );

        return response.data;
    },

    async listarComEstado(
        usuarioId: number
    ): Promise<PlantaComEstado[]> {

        const plantas = await plantaService.listar(usuarioId);

        const resultados = await Promise.allSettled(

            plantas.map(planta =>
                plantaService.consultarEstado(
                    usuarioId,
                    planta.id
                )
            )
        );

        return plantas.map((planta, index) => {

            const resultado = resultados[index];

            return {
                ...planta,

                monitoramento:
                    resultado.status === 'fulfilled'
                        ? resultado.value
                        : null,
            };
        });
    },
};