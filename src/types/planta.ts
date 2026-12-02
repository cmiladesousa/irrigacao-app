export interface PlantaRequest {
    nome: string;
    nomeEspecie: string;

    especieId?: number | null;

    umidadeMinima: number;
    umidadeIdeal: number;
    umidadeMaxima: number;

    intervaloSegundos?: number;
}

export interface Planta {
    id: number;
    usuarioId: number;

    nome: string;
    nomeEspecie: string;

    especieId?: number | null;
    dispositivoId?: number | string | null;

    umidadeMinima: number | null;
    umidadeIdeal: number | null;
    umidadeMaxima: number | null;

    intervaloSegundos?: number | null;
}

export type EstadoSolo =
    | 'SOLO_SECO'
    | 'SOLO_ADEQUADO'
    | 'SOLO_MUITO_UMIDO'
    | 'SEM_LEITURA';

export interface EstadoPlanta {
    plantaId: number;
    dispositivoId?: number | string | null;

    online: boolean;
    bombaLigada: boolean | null;

    umidade: number | null;
    dataHora: string | null;

    leituraDesatualizada: boolean;
    necessitaIrrigacao: boolean;

    estado: EstadoSolo;
}

export interface PlantaComEstado extends Planta {
    monitoramento: EstadoPlanta | null;
}