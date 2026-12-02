import {
    useCallback,
    useState,
} from 'react';

import { useFocusEffect } from 'expo-router';

import { plantaService } from '../services/planta.service';

import {
    dispositivoService,
    resolverIdentificador,
} from '../services/dispositivo.service';

import { irrigacaoService } from '../services/irrigacao.service';

import { obterMensagemErro } from '../utils/api-error';

import type {
    Planta,
    EstadoPlanta,
} from '../types/planta';

import type {
    EstadoDispositivo,
} from '../types/dispositivo';

import type {
    ComandoIrrigacao,
} from '../types/irrigacao';

export interface DadosMonitoramento {
    planta: Planta;
    estado: EstadoPlanta;
    identificador: string | null;
    dispositivo: EstadoDispositivo | null;
    comando: ComandoIrrigacao | null;
    atualizadoEm: number;
}

export async function consultarMonitoramento(
    usuarioId: number,
    plantaId: number
): Promise<DadosMonitoramento> {

    const [planta, estado] = await Promise.all([

        plantaService.buscar(usuarioId, plantaId),

        plantaService.consultarEstado(usuarioId, plantaId),
    ]);

    let identificador: string | null = null;

    if (planta.dispositivoId != null) {

        const dispositivos =
            await dispositivoService.listar(usuarioId);

        identificador = resolverIdentificador(
            estado.dispositivoId ?? planta.dispositivoId,
            dispositivos
        );
    }

    let dispositivo: EstadoDispositivo | null = null;
    let comando: ComandoIrrigacao | null = null;

    if (identificador) {

        [dispositivo, comando] = await Promise.all([

            dispositivoService.consultarEstado(identificador),

            irrigacaoService.consultarComando(identificador),
        ]);
    }

    return {
        planta,
        estado,
        identificador,
        dispositivo,
        comando,
        atualizadoEm: Date.now(),
    };
}

export function useMonitoramento(
    usuarioId: number | undefined,
    plantaId: number
) {

    const [dados, setDados] =
        useState<DadosMonitoramento | null>(null);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState('');

    const [revisao, setRevisao] = useState(0);

    const atualizar = useCallback(() => {

        setRevisao(valor => valor + 1);

    }, []);

    useFocusEffect(

        useCallback(() => {

            let ativo = true;

            let timer: ReturnType<typeof setTimeout>;

            setDados(null);
            setCarregando(true);
            setErro('');

            async function carregar() {

                if (!ativo) return;

                try {

                    if (
                        !usuarioId ||
                        !Number.isInteger(plantaId) ||
                        plantaId <= 0
                    ) {

                        throw new Error('Planta inválida.');
                    }

                    const resultado =
                        await consultarMonitoramento(
                            usuarioId,
                            plantaId
                        );

                    if (ativo) {

                        setDados(resultado);
                        setErro('');
                    }

                } catch (error) {

                    if (ativo) {

                        setErro(obterMensagemErro(error));
                    }

                } finally {

                    if (ativo) {

                        setCarregando(false);

                        timer = setTimeout(carregar, 3000);
                    }
                }
            }

            void carregar();

            return () => {

                ativo = false;

                clearTimeout(timer);
            };

        }, [usuarioId, plantaId, revisao])
    );

    return {
        dados,
        carregando,
        erro,
        atualizar,
    };
}