export interface Alerta {
    id: number;

    plantaId: number | null;
    nomePlanta: string | null;

    tipo: string;

    titulo: string;
    mensagem: string;

    criadoEm: string | null;
    lidoEm: string | null;

    lido: boolean;
}