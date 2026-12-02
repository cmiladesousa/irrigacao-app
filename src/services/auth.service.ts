import api from './api';

import type {
    LoginRequest,
    LoginResponse,
    CadastroRequest,
    UsuarioResponse,
} from '../types/auth';

export const authService = {

    async login(
        dados: LoginRequest
    ): Promise<LoginResponse> {

        const response = await api.post<LoginResponse>(
            '/auth/login',
            dados
        );

        return response.data;
    },

    async cadastrar(
        dados: CadastroRequest
    ): Promise<UsuarioResponse> {

        const response = await api.post<UsuarioResponse>(
            '/usuarios',
            dados
        );

        return response.data;
    },

    async logout(): Promise<void> {

        await api.post('/auth/logout');
    },
};