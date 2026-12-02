import {
    createContext,
    useContext,
    useEffect,
    useState,
    useRef,
    type ReactNode,
} from 'react';

import {
    AppState,
    Platform,
} from 'react-native';

import { useAuth } from './AuthContext';

import { alertaService } from '../services/alerta.service';
import { notificacaoService } from '../services/notificacao.service';

import { obterMensagemErro } from '../utils/api-error';

import type { Alerta } from '../types/alerta';

interface AlertasContextData {
    alertas: Alerta[];

    naoLidos: number;
    carregando: boolean;
    erro: string;

    notificacoesAtivas: boolean;

    atualizar: () => void;

    marcarComoLido: (id: number) => Promise<void>;

    ativarNotificacoes: () => Promise<boolean>;
}

const AlertasContext =
    createContext<AlertasContextData | null>(null);

export function AlertasProvider({
    children,
}: {
    children: ReactNode;
}) {

    const { sessao } = useAuth();

    const usuarioId = sessao?.usuarioId;

    const [alertas, setAlertas] = useState<Alerta[]>([]);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState('');

    const [notificacoesAtivas, setNotificacoesAtivas] =
        useState(false);

    const [revisao, setRevisao] = useState(0);

    const conhecidos = useRef(new Set<number>());

    const lidosConfirmados = useRef(new Set<number>());

    const primeiraConsulta = useRef(true);

    const notificacoesRef = useRef(false);

    function atualizar() {

        setRevisao(valor => valor + 1);
    }

    useEffect(() => {

        conhecidos.current.clear();
        lidosConfirmados.current.clear();

        primeiraConsulta.current = true;
        notificacoesRef.current = false;

        setAlertas([]);
        setNotificacoesAtivas(false);
        setCarregando(true);

    }, [usuarioId]);

    useEffect(() => {

        if (!usuarioId) return;

        const uid = usuarioId;

        let ativo = true;

        let timer: ReturnType<typeof setTimeout> | undefined;

        async function consultar() {

            if (!ativo) return;

            try {

                if (Platform.OS !== 'web' &&
                    AppState.currentState === 'background') {

                    return;
                }

                const dados = await alertaService.listar(uid);

                if (!ativo) return;

                const lista = dados.map(alerta => ({

                    ...alerta,

                    lido:
                        alerta.lido ||
                        lidosConfirmados.current.has(alerta.id),
                }));

                const novos = lista.filter(alerta =>

                    !alerta.lido &&
                    !conhecidos.current.has(alerta.id)
                );

                lista.forEach(alerta => {

                    conhecidos.current.add(alerta.id);
                });

                setAlertas(lista);
                setErro('');

                if (
                    !primeiraConsulta.current &&
                    notificacoesRef.current &&
                    novos.length > 0 &&
                    ativo &&
                    AppState.currentState === 'active'
                ) {

                    try {

                        await notificacaoService.exibir();

                    } catch (error) {

                        console.warn(
                            'Falha na notificação local:',
                            error
                        );
                    }
                }

                primeiraConsulta.current = false;

            } catch (error) {

                if (ativo) {
                    setErro(obterMensagemErro(error));
                }

            } finally {

                if (ativo) {

                    setCarregando(false);

                    timer = setTimeout(consultar, 15000);
                }
            }
        }

        void consultar();

        return () => {

            ativo = false;

            if (timer !== undefined) {
                clearTimeout(timer);
            }
        };

    }, [usuarioId, revisao]);

    async function marcarComoLido(id: number) {

        if (!usuarioId) return;

        await alertaService.marcarComoLido(
            usuarioId,
            id
        );

        lidosConfirmados.current.add(id);

        setAlertas(lista =>

            lista.map(alerta =>

                alerta.id === id

                    ? { ...alerta, lido: true }

                    : alerta
            )
        );

        atualizar();
    }

    async function ativarNotificacoes() {

        const permitido =
            await notificacaoService.solicitarPermissao();

        notificacoesRef.current = permitido;

        setNotificacoesAtivas(permitido);

        return permitido;
    }

    const naoLidos = alertas.filter(
        alerta => !alerta.lido
    ).length;

    return (

        <AlertasContext.Provider value={{

            alertas,
            naoLidos,
            carregando,
            erro,

            notificacoesAtivas,

            atualizar,
            marcarComoLido,
            ativarNotificacoes,
        }}>

            {children}

        </AlertasContext.Provider>
    );
}

export function useAlertas() {

    const contexto = useContext(AlertasContext);

    if (!contexto) {

        throw new Error(
            'useAlertas deve ser utilizado dentro de AlertasProvider.'
        );
    }

    return contexto;
}