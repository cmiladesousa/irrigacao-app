import axios from 'axios';

export function obterMensagemErro(error: unknown): string {

    if (axios.isAxiosError(error)) {

        if (
            error.code === 'ECONNABORTED' ||
            error.code === 'ETIMEDOUT'
        ) {
            return 'O servidor demorou muito para responder.';
        }

        if (!error.response) {

            return 'Não foi possível conectar ao servidor.';
        }

        const status = error.response.status;

        const dados = error.response.data;

        if (
            status >= 400 &&
            status < 500 &&
            typeof dados?.message === 'string' &&
            dados.message.trim()
        ) {
            return dados.message;
        }

        switch (status) {

            case 400:
                return 'Os dados enviados são inválidos.';

            case 401:
                return 'Autenticação inválida ou sessão expirada.';

            case 403:
                return 'Você não possui permissão para esta operação.';

            case 404:
                return 'Recurso não encontrado.';

            case 409:
                return 'A operação entrou em conflito com o estado atual.';

            case 500:
                return 'Ocorreu um erro interno no servidor.';

            case 503:
                return 'Serviço temporariamente indisponível.';

            default:
                return 'Não foi possível realizar a operação.';
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'Ocorreu um erro inesperado.';
}