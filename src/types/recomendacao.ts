export interface Coordenadas {
    lat: number;
    lon: number;
}

export interface Recomendacao {
    titulo: string;
    mensagem: string;
}

export interface Clima {
    disponivel: boolean;

    temperaturaMaxima: number | null;
    probabilidadeChuva: number | null;

    mensagem: string | null;

    alertas: Recomendacao[];
}