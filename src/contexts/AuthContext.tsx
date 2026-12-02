import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef,
} from 'react';

import type { ReactNode } from 'react';
import axios from 'axios';

import api from '../services/api';
import { authService } from '../services/auth.service';

import {
    salvarSessao,
    obterSessao,
    removerSessao,
} from '../storage/token.storage';

import type {
    Sessao,
    LoginRequest,
    CadastroRequest,
} from '../types/auth';

interface AuthContextData {
    sessao: Sessao | null;
    autenticado: boolean;
    carregando: boolean;

    login: (dados: LoginRequest) => Promise<void>;
    cadastrar: (dados: CadastroRequest) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData | null>(null);

function sessaoValida(sessao: Sessao): boolean {

    const expiracao = Date.parse(sessao.expiraEm);

    return Boolean(sessao.token) &&
        Number.isFinite(expiracao) &&
        expiracao > Date.now();
}

export function AuthProvider({
    children,
}: {
    children: ReactNode;
}) {

    const [sessao, setSessao] = useState<Sessao | null>(null);
    const [carregando, setCarregando] = useState(true);

    const sessaoRef = useRef<Sessao | null>(null);

    function atualizarSessao(novaSessao: Sessao | null) {
        sessaoRef.current = novaSessao;
        setSessao(novaSessao);
    }

    // Encerramento da sessão local.
    const limparSessao = useCallback(async (
        tokenEsperado?: string
    ) => {

        if (
            tokenEsperado &&
            sessaoRef.current?.token !== tokenEsperado
        ) {
            return;
        }

        sessaoRef.current = null;
        setSessao(null);

        await removerSessao();

    }, []);

    // Recuperação da sessão ao iniciar o aplicativo.
    useEffect(() => {

        async function carregarSessao() {

            try {

                const sessaoArmazenada = await obterSessao();

                if (
                    sessaoArmazenada &&
                    sessaoValida(sessaoArmazenada)
                ) {
                    atualizarSessao(sessaoArmazenada);
                } else {
                    await limparSessao();
                }

            } catch (error) {

                console.warn(
                    'Erro ao recuperar sessão:',
                    error
                );

                try {
                    await limparSessao();
                } catch (erroStorage) {
                    console.warn(erroStorage);
                }

            } finally {
                setCarregando(false);
            }
        }

        void carregarSessao();

    }, [limparSessao]);

    // Tratamento de tokens invalidados pelo backend.
    useEffect(() => {

        const interceptor = api.interceptors.response.use(

            (response) => response,

            async (error) => {

                if (
                    axios.isAxiosError(error) &&
                    error.response?.status === 401
                ) {

                    const tokenAtual = sessaoRef.current?.token;

                    const authorization =
                        error.config?.headers?.Authorization;

                    if (
                        tokenAtual &&
                        authorization === `Bearer ${tokenAtual}`
                    ) {
                        try {
                            await limparSessao(tokenAtual);
                        } catch (erroStorage) {
                            console.warn(erroStorage);
                        }
                    }
                }

                return Promise.reject(error);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptor);
        };

    }, [limparSessao]);

    // Encerramento automático após a expiração.
    useEffect(() => {

        if (!sessao) {
            return;
        }

        const tempoRestante =
            Date.parse(sessao.expiraEm) - Date.now();

        const timer = setTimeout(() => {

            void limparSessao(sessao.token).catch(console.warn);

        }, Math.max(0, tempoRestante));

        return () => clearTimeout(timer);

    }, [sessao, limparSessao]);

    async function login(dados: LoginRequest) {

        const novaSessao = await authService.login(dados);

        if (!sessaoValida(novaSessao)) {
            throw new Error(
                'O servidor retornou uma sessão inválida.'
            );
        }

        await salvarSessao(novaSessao);

        atualizarSessao(novaSessao);
    }

    async function cadastrar(dados: CadastroRequest) {

        await authService.cadastrar(dados);
    }

    async function logout() {

        const tokenAtual = sessaoRef.current?.token;

        try {

            if (tokenAtual) {
                await authService.logout();
            }

        } catch (error) {

            console.warn(
                'Não foi possível invalidar o token no servidor.',
                error
            );

        } finally {

            await limparSessao(tokenAtual);
        }
    }

    return (

        <AuthContext.Provider
            value={{
                sessao,
                autenticado: Boolean(sessao),
                carregando,
                login,
                cadastrar,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth deve ser utilizado dentro do AuthProvider.'
        );
    }

    return context;
}