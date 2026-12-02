import { useRef, useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import {
    router,
    useLocalSearchParams,
} from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../../contexts/AuthContext';

import {
    useMonitoramento,
    consultarMonitoramento,
} from '../../../../hooks/useMonitoramento';

import { irrigacaoService } from '../../../../services/irrigacao.service';

import { IndicadorUmidade } from '../../../../components/irrigacao/IndicadorUmidade';

import { Button } from '../../../../components/auth/Button';

import { Colors } from '../../../../constants/colors';

import { obterMensagemErro } from '../../../../utils/api-error';

import {
    mensagemComando,
    possuiComandoPendente,
} from '../../../../utils/confirmacao';

import type {
    AcaoIrrigacao,
    ComandoIrrigacao,
} from '../../../../types/irrigacao';

const estados = {

    SOLO_SECO: {
        texto: 'Solo seco',
        cor: Colors.dry,
    },

    SOLO_ADEQUADO: {
        texto: 'Solo adequado',
        cor: Colors.adequate,
    },

    SOLO_MUITO_UMIDO: {
        texto: 'Solo muito úmido',
        cor: Colors.wet,
    },

    SEM_LEITURA: {
        texto: 'Sem leitura',
        cor: Colors.offline,
    },
};

export default function DetalhesPlanta() {

    const { sessao } = useAuth();

    const { id } = useLocalSearchParams<{ id: string }>();

    const plantaId = Number(id);
    const usuarioId = sessao?.usuarioId;

    const {
        dados,
        carregando,
        erro,
        atualizar,
    } = useMonitoramento(usuarioId, plantaId);

    const [enviando, setEnviando] = useState(false);

    const [erroComando, setErroComando] = useState('');

    const [comandoSolicitado, setComandoSolicitado] =
        useState<ComandoIrrigacao | null>(null);

    const bloqueio = useRef(false);

    const estado = dados?.estado;

    const dispositivo = dados?.dispositivo ?? null;

    const comando = dados?.comando ?? null;

    const leituraDesatualizada =
        !estado ||
        estado.leituraDesatualizada !== false ||
        estado.online !== true ||
        Boolean(erro);

    const online =
        !erro &&
        dispositivo?.online === true;

    const bombaLigada =
        online ? dispositivo?.bombaLigada ?? null : null;

    const comandoPendente =
        possuiComandoPendente(comando, dispositivo);

    const classificacao = estado
        ? estados[estado.estado]
        : undefined;

    const corUmidade = leituraDesatualizada

        ? Colors.offline

        : classificacao?.cor ?? Colors.offline;

    const podeLigar =
        online &&
        bombaLigada === false &&
        !comandoPendente &&
        !enviando;

    const podeDesligar =
        online &&
        bombaLigada !== null &&
        !enviando;

    async function enviarComando(acao: AcaoIrrigacao) {

        if (
            !usuarioId ||
            !dados?.identificador ||
            bloqueio.current
        ) {
            return;
        }

        bloqueio.current = true;

        setEnviando(true);
        setErroComando('');
        setComandoSolicitado(null);

        let envioIniciado = false;

        try {

            // Revalidar o estado antes de enviar o comando.
            const atual = await consultarMonitoramento(
                usuarioId,
                plantaId
            );

            const atualDispositivo = atual.dispositivo;

            if (
                atual.identificador !== dados.identificador ||
                !atualDispositivo?.online ||
                atualDispositivo.bombaLigada === null
            ) {

                setErroComando(
                    'O dispositivo está indisponível ou a associação mudou.'
                );

                return;
            }

            if (
                acao === 'ON' &&
                (
                    atualDispositivo.bombaLigada !== false ||
                    possuiComandoPendente(
                        atual.comando,
                        atualDispositivo
                    )
                )
            ) {

                setErroComando(
                    'Existe uma irrigação ou comando anterior pendente.'
                );

                return;
            }

            envioIniciado = true;

            const resposta = acao === 'ON'

                ? await irrigacaoService.ligar(atual.identificador)

                : await irrigacaoService.desligar(atual.identificador);

            setComandoSolicitado(resposta);

        } catch (error) {

            setErroComando(

                envioIniciado

                    ? obterMensagemErro(error) +
                      ' Verifique o estado do dispositivo antes ' +
                      'de solicitar outro acionamento.'

                    : obterMensagemErro(error)
            );

        } finally {

            atualizar();

            setEnviando(false);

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
                    {erro || 'Monitoramento indisponível.'}
                </Text>

                <Button
                    titulo="Tentar novamente"
                    onPress={atualizar}
                />

            </View>
        );
    }

    const { planta } = dados;

    const mesmoComando =
        comandoSolicitado !== null &&
        comando?.dispositivoId === comandoSolicitado.dispositivoId &&
        comando?.sessao === comandoSolicitado.sessao &&
        comando?.seq === comandoSolicitado.seq &&
        comando?.acao === comandoSolicitado.acao;

    const statusSolicitacao = comandoSolicitado

        ? mesmoComando && !erro

            ? mensagemComando(comando)

            : 'Comando solicitado. A confirmação atual não corresponde ' +
              'à sequência desta solicitação.'

        : '';

    return (

        <ScrollView contentContainerStyle={styles.container}>

            <View style={styles.header}>

                <View style={{ flex: 1 }}>

                    <Text style={styles.title}>
                        {planta.nome}
                    </Text>

                    <Text style={styles.description}>
                        {planta.nomeEspecie}
                    </Text>

                </View>

                <Pressable
                    onPress={atualizar}
                    accessibilityLabel="Atualizar monitoramento"
                    disabled={enviando}
                >

                    <Ionicons
                        name="refresh-outline"
                        color={Colors.primary}
                        size={28}
                    />

                </Pressable>

            </View>

            {erro !== '' && (

                <Text style={styles.error}>
                    Falha na atualização: {erro}
                </Text>

            )}

            <View style={styles.card}>

                <View style={styles.indicator}>

                    <IndicadorUmidade
                        umidade={estado?.umidade ?? null}
                        cor={corUmidade}
                    />

                    <Text style={[
                        styles.status,
                        { color: corUmidade },
                    ]}>

                        {classificacao?.texto ??
                            'Monitoramento indisponível'}

                    </Text>

                    {leituraDesatualizada && (

                        <Text style={styles.warning}>
                            Leitura ausente ou potencialmente desatualizada.
                        </Text>

                    )}

                </View>

                <View style={styles.limits}>

                    <View style={styles.limit}>

                        <Text style={styles.limitLabel}>
                            Mínima
                        </Text>

                        <Text style={styles.limitValue}>
                            {planta.umidadeMinima ?? '--'}%
                        </Text>

                    </View>

                    <View style={styles.limit}>

                        <Text style={styles.limitLabel}>
                            Ideal
                        </Text>

                        <Text style={styles.limitValue}>
                            {planta.umidadeIdeal ?? '--'}%
                        </Text>

                    </View>

                    <View style={styles.limit}>

                        <Text style={styles.limitLabel}>
                            Máxima
                        </Text>

                        <Text style={styles.limitValue}>
                            {planta.umidadeMaxima ?? '--'}%
                        </Text>

                    </View>

                </View>

            </View>

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Sistema de irrigação
                </Text>

                <Text style={[
                    styles.status,

                    {
                        color: bombaLigada === true
                            ? Colors.secondary
                            : Colors.text,
                    },
                ]}>

                    {bombaLigada === true

                        ? 'Bomba ligada'

                        : bombaLigada === false

                            ? 'Bomba desligada'

                            : 'Estado da bomba desconhecido'}

                </Text>

                <Text style={styles.description}>

                    Último comando: {
                        erro
                            ? 'Consulta indisponível'
                            : mensagemComando(comando)
                    }

                </Text>

                {statusSolicitacao !== '' && (

                    <Text style={styles.description}>
                        {statusSolicitacao}
                    </Text>

                )}

                {erroComando !== '' && (

                    <Text style={styles.error}>
                        {erroComando}
                    </Text>

                )}

                <Button
                    titulo="Iniciar irrigação"
                    disabled={!podeLigar}
                    carregando={enviando}
                    onPress={() => void enviarComando('ON')}
                />

                <Pressable

                    disabled={!podeDesligar}

                    onPress={() => void enviarComando('OFF')}

                    style={[
                        styles.stopButton,

                        !podeDesligar && {
                            opacity: 0.45,
                        },
                    ]}
                >

                    <Ionicons
                        name="stop-circle-outline"
                        size={22}
                        color={Colors.white}
                    />

                    <Text style={styles.stopText}>
                        Interromper irrigação
                    </Text>

                </Pressable>

                {!online && (

                    <Text style={styles.warning}>
                        Controle remoto indisponível.
                        Verifique a conexão do ESP32.
                    </Text>

                )}

            </View>

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Dispositivo IoT
                </Text>

                <Text style={styles.description}>

                    Identificador: {
                        dados.identificador ??
                        'Não disponível'
                    }

                </Text>

                <Text style={[
                    styles.status,

                    {
                        color: online
                            ? Colors.success
                            : Colors.offline,
                    },
                ]}>

                    {online

                        ? 'Dispositivo conectado'

                        : dispositivo && !erro

                            ? 'Dispositivo desconectado'

                            : 'Estado indisponível'}

                </Text>

                <Text style={styles.description}>

                    Último contato: {

                        dispositivo?.ultimoContato

                            ? new Date(
                                dispositivo.ultimoContato
                            ).toLocaleString('pt-BR')

                            : '--'
                    }

                </Text>

                <Button

                    titulo="Gerenciar associação"

                    disabled={enviando}

                    onPress={() => router.push({

                        pathname: '/plantas/[id]/dispositivo',

                        params: { id: String(plantaId) },
                    })}
                />

            </View>

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Configurações
                </Text>

                <Text style={styles.description}>
                    Configure os limites de umidade, o intervalo de
                    monitoramento e o modo de irrigação automática.
                </Text>

                <Button
                    titulo="Configurações da planta"
                    disabled={enviando}
                    onPress={() => router.push({
                        pathname: '/plantas/[id]/configuracoes',
                        params: {
                            id: String(plantaId),
                        },
                    })}
                />

            </View>

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Recomendações
                </Text>

                <Text style={styles.description}>
                    Consulte orientações de cuidado, informações
                    sobre a espécie e previsões meteorológicas.
                </Text>

                <Button

                    titulo="Ver recomendações"

                    disabled={enviando}

                    onPress={() => router.push({

                        pathname: '/plantas/[id]/recomendacoes',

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
        gap: 20,
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 16,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
    },

    description: {
        fontSize: 14,
        lineHeight: 21,
        color: Colors.textSecondary,
        marginVertical: 8,
    },

    card: {
        padding: 20,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
        gap: 10,
    },

    indicator: {
        alignItems: 'center',
        paddingVertical: 20,
    },

    sectionTitle: {
        color: Colors.text,
        fontSize: 20,
        fontWeight: 'bold',
    },

    status: {
        fontSize: 16,
        fontWeight: '600',
        marginVertical: 8,
    },

    limits: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 20,
    },

    limit: {
        flex: 1,
        alignItems: 'center',
    },

    limitLabel: {
        color: Colors.textSecondary,
        fontSize: 13,
    },

    limitValue: {
        color: Colors.text,
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 6,
    },

    stopButton: {
        backgroundColor: Colors.danger,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
    },

    stopText: {
        color: Colors.white,
        fontWeight: '600',
    },

    warning: {
        color: Colors.textSecondary,
        fontSize: 13,
        lineHeight: 20,
        textAlign: 'center',
        marginTop: 10,
    },

    error: {
        color: Colors.danger,
        fontSize: 14,
        lineHeight: 20,
    },
});