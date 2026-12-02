import {
    useState,
    useCallback,
    useRef,
} from 'react';

import {
    View,
    Text,
    ScrollView,
    Switch,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import {
    router,
    useLocalSearchParams,
    useFocusEffect,
} from 'expo-router';

import { useAuth } from '../../../../contexts/AuthContext';

import { plantaService } from '../../../../services/planta.service';

import {
    dispositivoService,
    resolverIdentificador,
} from '../../../../services/dispositivo.service';

import { configuracaoService } from '../../../../services/configuracao.service';

import { Button } from '../../../../components/auth/Button';

import { Colors } from '../../../../constants/colors';

import { obterMensagemErro } from '../../../../utils/api-error';

import type { Planta } from '../../../../types/planta';

import type {
    EstadoDispositivo,
} from '../../../../types/dispositivo';

import type {
    EstadoMonitoramento,
    ConfiguracaoAutomatica,
} from '../../../../types/configuracao';

// Manter false até a validação física da Etapa 12.
const PERMITIR_HABILITAR_AUTOMACAO = false;

interface DadosConfiguracao {
    planta: Planta;
    dispositivo: EstadoDispositivo | null;
    monitoramento: EstadoMonitoramento | null;
    automatico: ConfiguracaoAutomatica;
}

export default function ConfiguracoesPlanta() {

    const { sessao } = useAuth();

    const { id } = useLocalSearchParams<{ id: string }>();

    const plantaId = Number(id);
    const usuarioId = sessao?.usuarioId;

    const [dados, setDados] =
        useState<DadosConfiguracao | null>(null);

    const [carregando, setCarregando] = useState(true);

    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');

    const bloqueio = useRef(false);

    const [revisao, setRevisao] = useState(0);

    function atualizar() {

        setRevisao(valor => valor + 1);
    }

    useFocusEffect(

        useCallback(() => {

            let ativo = true;

            async function carregar() {

                setCarregando(true);
                setErro('');

                try {

                    if (
                        !usuarioId ||
                        !Number.isInteger(plantaId) ||
                        plantaId <= 0
                    ) {
                        throw new Error('Planta inválida.');
                    }

                    const [planta, automatico] =
                        await Promise.all([

                            plantaService.buscar(
                                usuarioId,
                                plantaId
                            ),

                            configuracaoService.consultarAutomatico(
                                usuarioId,
                                plantaId
                            ),
                        ]);

                    let dispositivo: EstadoDispositivo | null =
                        null;

                    let monitoramento: EstadoMonitoramento | null =
                        null;

                    if (planta.dispositivoId != null) {

                        const lista =
                            await dispositivoService.listar(usuarioId);

                        const identificador = resolverIdentificador(
                            planta.dispositivoId,
                            lista
                        );

                        if (identificador) {

                            [dispositivo, monitoramento] =
                                await Promise.all([

                                    dispositivoService.consultarEstado(
                                        identificador
                                    ),

                                    configuracaoService.consultarMonitoramento(
                                        usuarioId,
                                        plantaId
                                    ),
                                ]);
                        }
                    }

                    if (ativo) {

                        setDados({
                            planta,
                            dispositivo,
                            monitoramento,
                            automatico,
                        });
                    }

                } catch (error) {

                    if (ativo) {
                        setErro(obterMensagemErro(error));
                    }

                } finally {

                    if (ativo) setCarregando(false);
                }
            }

            void carregar();

            return () => {
                ativo = false;
            };

        }, [usuarioId, plantaId, revisao])
    );

    async function sincronizar() {

        if (
            !usuarioId ||
            bloqueio.current ||
            carregando ||
            erro ||
            !dados?.dispositivo?.online
        ) {
            return;
        }

        bloqueio.current = true;

        setSalvando(true);
        setErro('');
        setMensagem('');

        try {

            await configuracaoService.sincronizar(
                usuarioId,
                plantaId
            );

            setMensagem(
                'Configuração enviada. Atualize a consulta para ' +
                'verificar a confirmação do ESP32.'
            );

        } catch (error) {

            setErro(obterMensagemErro(error));

        } finally {

            setSalvando(false);
            bloqueio.current = false;

            atualizar();
        }
    }

    async function alterarAutomatico(habilitado: boolean) {

        if (
            !usuarioId ||
            bloqueio.current ||
            carregando
        ) {
            return;
        }

        if (habilitado && !PERMITIR_HABILITAR_AUTOMACAO) {

            setMensagem(
                'A habilitação estará disponível após a validação física.'
            );

            return;
        }

        if (
            habilitado &&
            (
                erro ||
                !dados?.dispositivo?.online ||
                dados.dispositivo.bombaLigada !== false
            )
        ) {

            setMensagem(
                'Confirme que o ESP32 está disponível e a bomba desligada.'
            );

            return;
        }

        bloqueio.current = true;

        setSalvando(true);
        setErro('');
        setMensagem('');

        try {

            await configuracaoService.atualizarAutomatico(
                usuarioId,
                plantaId,
                habilitado
            );

            const configuracao =
                await configuracaoService.consultarAutomatico(
                    usuarioId,
                    plantaId
                );

            setDados(atual => atual

                ? {
                    ...atual,
                    automatico: configuracao,
                }

                : atual
            );

            setMensagem(

                habilitado

                    ? 'Configuração de automação atualizada.'

                    : 'Automação desativada. Para interromper um ciclo ' +
                      'em andamento, utilize o comando de desligamento.'
            );

        } catch (error) {

            setErro(obterMensagemErro(error));

        } finally {

            setSalvando(false);
            bloqueio.current = false;
        }
    }

    if (carregando && !dados) {

        return (

            <View style={styles.center}>

                <ActivityIndicator
                    size="large"
                    color={Colors.primary}
                />

            </View>
        );
    }

    if (!dados) {

        return (

            <View style={styles.center}>

                <Text style={styles.error}>
                    {erro || 'Configurações indisponíveis.'}
                </Text>

                <Button
                    titulo="Tentar novamente"
                    onPress={atualizar}
                />

            </View>
        );
    }

    const {
        planta,
        dispositivo,
        monitoramento,
        automatico,
    } = dados;

    const online =
        !erro &&
        dispositivo?.online === true;

    const sincronizado =
        online &&
        monitoramento?.sincronizado === true;

    function mostrarLimite(valor: number | null | undefined) {

        return valor == null
            ? 'Não definido'
            : `${valor}%`;
    }

    return (

        <ScrollView contentContainerStyle={styles.container}>

            <Text style={styles.title}>
                {planta.nome}
            </Text>

            <Text style={styles.subtitle}>
                {planta.nomeEspecie}
            </Text>

            {erro !== '' && (

                <Text style={styles.error}>
                    {erro}
                </Text>

            )}

            {mensagem !== '' && (

                <Text style={styles.message}>
                    {mensagem}
                </Text>

            )}

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Limites de umidade
                </Text>

                <Text style={styles.text}>
                    Mínima: {mostrarLimite(planta.umidadeMinima)}
                </Text>

                <Text style={styles.text}>
                    Ideal: {mostrarLimite(planta.umidadeIdeal)}
                </Text>

                <Text style={styles.text}>
                    Máxima: {mostrarLimite(planta.umidadeMaxima)}
                </Text>

                <Button

                    titulo="Editar limites e intervalo"

                    disabled={salvando || carregando}

                    onPress={() => router.push({

                        pathname: '/plantas/[id]/editar',

                        params: {
                            id: String(plantaId),
                        },
                    })}
                />

            </View>

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Monitoramento
                </Text>

                <Text style={styles.text}>

                    Intervalo configurado: {
                        planta.intervaloSegundos != null

                            ? `${planta.intervaloSegundos} s`

                            : 'Padrão do sistema'
                    }

                </Text>

                <Text style={styles.text}>

                    Intervalo reportado: {
                        dispositivo?.intervaloSegundos != null

                            ? `${dispositivo.intervaloSegundos} s`

                            : 'Indisponível'
                    }

                </Text>

                <Text style={styles.text}>
                    Dispositivo: {
                        online
                            ? 'Conectado'
                            : 'Indisponível'
                    }
                </Text>

                <Text style={[

                    styles.status,

                    {
                        color: sincronizado
                            ? Colors.success
                            : Colors.warning,
                    },
                ]}>

                    {!online

                        ? 'Sincronização não verificável'

                        : sincronizado

                            ? 'Configuração sincronizada'

                            : 'Configuração não confirmada'}

                </Text>

                <Button

                    titulo="Sincronizar com ESP32"

                    carregando={salvando}

                    disabled={
                        !online ||
                        carregando ||
                        planta.intervaloSegundos == null
                    }

                    onPress={sincronizar}
                />

                <Button
                    titulo="Atualizar estado"
                    disabled={salvando || carregando}
                    onPress={atualizar}
                />

            </View>

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Irrigação automática
                </Text>

                <View style={styles.switchRow}>

                    <View style={{ flex: 1 }}>

                        <Text style={styles.switchTitle}>
                            Habilitar para esta planta
                        </Text>

                        <Text style={styles.subtitle}>

                            {automatico.habilitado
                                ? 'Habilitada na configuração da planta'
                                : 'Desativada'}

                        </Text>

                    </View>

                    <Switch

                        value={automatico.habilitado}

                        disabled={
                            salvando ||
                            carregando ||
                            (
                                !automatico.habilitado &&
                                !PERMITIR_HABILITAR_AUTOMACAO
                            )
                        }

                        onValueChange={valor =>
                            void alterarAutomatico(valor)
                        }

                        trackColor={{
                            false: Colors.border,
                            true: Colors.primaryLight,
                        }}

                        thumbColor={automatico.habilitado

                            ? Colors.primary

                            : Colors.white
                        }
                    />

                </View>

                <Text style={styles.subtitle}>

                    A automação depende também da habilitação
                    global no backend e das condições de segurança.

                </Text>

                {!PERMITIR_HABILITAR_AUTOMACAO && (

                    <Text style={styles.warning}>

                        Habilitação bloqueada até a validação física
                        do sistema na Etapa 12.

                    </Text>

                )}

                <Text style={styles.warning}>

                    Desativar a automação não garante a interrupção
                    imediata de uma irrigação em andamento.

                </Text>

                <Button

                    titulo="Voltar ao controle de irrigação"

                    disabled={salvando}

                    onPress={() => router.replace({

                        pathname: '/plantas/[id]',

                        params: {
                            id: String(plantaId),
                        },
                    })}
                />

            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        padding: 20,
        paddingBottom: 40,
        width: '100%',
        maxWidth: 700,
        alignSelf: 'center',
        gap: 16,
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 16,
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
    },

    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: Colors.textSecondary,
    },

    card: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 16,
        padding: 20,
        gap: 14,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 6,
    },

    text: {
        fontSize: 15,
        color: Colors.text,
    },

    status: {
        fontSize: 14,
        fontWeight: '600',
    },

    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },

    switchTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },

    warning: {
        color: '#946200',
        fontSize: 13,
        lineHeight: 20,
    },

    error: {
        color: Colors.danger,
        lineHeight: 21,
    },

    message: {
        color: Colors.text,
        lineHeight: 21,
    },
});