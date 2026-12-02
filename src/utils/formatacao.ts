export function formatarData(
    valor?: string | null
): string {

    if (!valor) {
        return 'Não disponível';
    }

    const data = new Date(valor);

    if (!Number.isFinite(data.getTime())) {
        return 'Data inválida';
    }

    return data.toLocaleString('pt-BR');
}

export function formatarHorario(
    valor: string
): string {

    return new Date(valor).toLocaleTimeString(
        'pt-BR',
        {
            hour: '2-digit',
            minute: '2-digit',
        }
    );
}

export function formatarDuracao(
    milissegundos?: number | null
): string {

    if (
        milissegundos == null ||
        !Number.isFinite(milissegundos) ||
        milissegundos < 0
    ) {
        return 'Não confirmada';
    }

    const segundos = milissegundos / 1000;

    if (segundos < 60) {
        return `${segundos.toFixed(1)} s`;
    }

    const minutos = Math.floor(segundos / 60);

    const restantes = segundos % 60;

    return `${minutos} min ${restantes.toFixed(0)} s`;
}

export function formatarUmidade(
    valor?: number | null
): string {

    return valor == null
        ? '--'
        : `${valor.toFixed(1)}%`;
}