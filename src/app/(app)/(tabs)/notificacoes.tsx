import { useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    Pressable,
    Platform,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { useAlertas } from '../../../contexts/AlertasContext';

import { Button } from '../../../components/auth/Button';

import { Colors } from '../../../constants/colors';

import { formatarData } from '../../../utils/formatacao';

import { obterMensagemErro } from '../../../utils/api-error';

export default function Notificacoes() {

    const {
        alertas,
        naoLidos,
        carregando,
        erro,
        atualizar,
        marcarComoLido,
        notificacoesAtivas,
        ativarNotificacoes,
    } = useAlertas();

    const [somenteNaoLidos, setSomenteNaoLidos] =
        useState(false);

    const [processando, setProcessando] =
        useState<number | null>(null);

    const [mensagem, setMensagem] = useState('');

    const [erroAcao, setErroAcao] = useState('');

    const [solicitandoPermissao, setSolicitandoPermissao] =
        useState(false);

    const lista = alertas.filter(alerta =>

        !somenteNaoLidos || !alerta.lido

    ).sort((a, b) =>

        (Date.parse(b.criadoEm ?? '') || 0) -
        (Date.parse(a.criadoEm ?? '') || 0) ||
        b.id - a.id
    );

    async function ler(id: number) {

        if (processando !== null) return;

        setProcessando(id);
        setErroAcao('');

        try {

            await marcarComoLido(id);

        } catch (error) {

            setErroAcao(obterMensagemErro(error));

        } finally {

            setProcessando(null);
        }
    }

    async function habilitarNotificacoes() {

        setSolicitandoPermissao(true);
        setErroAcao('');
        setMensagem('');

        try {

            const permitido = await ativarNotificacoes();

            setMensagem(

                permitido

                    ? 'Notificações locais ativadas nesta sessão.'

                    : 'Permissão não concedida. Verifique as configurações do Android.'
            );

        } catch (error) {

            setErroAcao(obterMensagemErro(error));

        } finally {

            setSolicitandoPermissao(false);
        }
    }

    return (

        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <ScrollView contentContainerStyle={styles.content}>

                <View style={styles.header}>

                    <Text style={styles.title}>
                        Notificações
                    </Text>

                    <Pressable
                        onPress={atualizar}
                        accessibilityLabel="Atualizar alertas"
                    >

                        <Ionicons
                            name="refresh-outline"
                            size={28}
                            color={Colors.primary}
                        />

                    </Pressable>

                </View>

                <Text style={styles.description}>
                    Acompanhe os alertas relacionados às suas plantas.
                </Text>

                <View style={styles.summary}>

                    <Ionicons
                        name="notifications-outline"
                        size={32}
                        color={Colors.primary}
                    />

                    <View style={{ flex: 1 }}>

                        <Text style={styles.count}>
                            {naoLidos}
                        </Text>

                        <Text style={styles.description}>
                            Alertas não lidos
                        </Text>

                    </View>

                </View>

                {Platform.OS === 'android' &&
                    !notificacoesAtivas && (

                    <Button
                        titulo="Ativar notificações do celular"
                        carregando={solicitandoPermissao}
                        onPress={habilitarNotificacoes}
                    />

                )}

                {mensagem !== '' && (

                    <Text style={styles.description}>
                        {mensagem}
                    </Text>

                )}

                <View style={styles.filters}>

                    <Pressable

                        onPress={() =>
                            setSomenteNaoLidos(false)
                        }

                        style={[
                            styles.filter,

                            !somenteNaoLidos &&
                            styles.selected,
                        ]}
                    >

                        <Text style={[
                            styles.filterText,

                            !somenteNaoLidos &&
                            styles.selectedText,
                        ]}>

                            Todos

                        </Text>

                    </Pressable>

                    <Pressable

                        onPress={() =>
                            setSomenteNaoLidos(true)
                        }

                        style={[
                            styles.filter,

                            somenteNaoLidos &&
                            styles.selected,
                        ]}
                    >

                        <Text style={[
                            styles.filterText,

                            somenteNaoLidos &&
                            styles.selectedText,
                        ]}>

                            Não lidos

                        </Text>

                    </Pressable>

                </View>

                {erro !== '' && (

                    <Text style={styles.error}>
                        {erro}
                    </Text>

                )}

                {erroAcao !== '' && (

                    <Text style={styles.error}>
                        {erroAcao}
                    </Text>

                )}

                {carregando && (

                    <ActivityIndicator
                        size="large"
                        color={Colors.primary}
                    />

                )}

                {!carregando &&
                    !erro &&
                    lista.length === 0 && (

                    <View style={styles.empty}>

                        <Ionicons
                            name="checkmark-circle-outline"
                            size={56}
                            color={Colors.primaryLight}
                        />

                        <Text style={styles.description}>
                            Nenhum alerta neste filtro.
                        </Text>

                    </View>

                )}

                {lista.map(alerta => (

                    <View
                        key={alerta.id}

                        style={[
                            styles.card,

                            !alerta.lido &&
                            styles.unreadCard,
                        ]}
                    >

                        <View style={styles.alertHeader}>

                            <Ionicons

                                name={
                                    alerta.tipo === 'BAIXA_UMIDADE'
                                        ? 'water-outline'
                                        : 'alert-circle-outline'
                                }

                                size={28}

                                color={
                                    alerta.tipo === 'BAIXA_UMIDADE'
                                        ? Colors.dry
                                        : Colors.primary
                                }
                            />

                            <View style={{ flex: 1 }}>

                                <Text style={styles.alertTitle}>
                                    {alerta.titulo}
                                </Text>

                                <Text style={styles.description}>
                                    {alerta.nomePlanta ??
                                        (
                                            alerta.plantaId != null
                                                ? `Planta #${alerta.plantaId}`
                                                : 'Monitoramento'
                                        )}
                                </Text>

                            </View>

                            {!alerta.lido && (

                                <View style={styles.dot} />

                            )}

                        </View>

                        <Text style={styles.message}>
                            {alerta.mensagem}
                        </Text>

                        <Text style={styles.date}>
                            {formatarData(alerta.criadoEm)}
                        </Text>

                        {!alerta.lido ? (

                            <Pressable

                                disabled={processando !== null}

                                onPress={() => void ler(alerta.id)}

                                style={styles.readButton}
                            >

                                <Text style={styles.readText}>

                                    {processando === alerta.id
                                        ? 'Atualizando...'
                                        : 'Marcar como lido'}

                                </Text>

                            </Pressable>

                        ) : (

                            <Text style={styles.readStatus}>
                                ✓ Lido
                            </Text>

                        )}

                    </View>
                ))}

            </ScrollView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    content: {
        padding: 20,
        paddingBottom: 40,
        width: '100%',
        maxWidth: 800,
        alignSelf: 'center',
        gap: 16,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
    },

    description: {
        color: Colors.textSecondary,
        fontSize: 14,
        lineHeight: 21,
    },

    summary: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        gap: 16,
        borderRadius: 16,
        backgroundColor: '#E8F5E9',
    },

    count: {
        fontSize: 30,
        color: Colors.primary,
        fontWeight: 'bold',
    },

    filters: {
        flexDirection: 'row',
        gap: 10,
    },

    filter: {
        padding: 12,
        paddingHorizontal: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },

    selected: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },

    filterText: {
        color: Colors.text,
        fontWeight: '500',
    },

    selectedText: {
        color: Colors.white,
    },

    card: {
        padding: 18,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 16,
    },

    unreadCard: {
        borderLeftWidth: 4,
        borderLeftColor: Colors.primary,
    },

    alertHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    alertTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: Colors.text,
    },

    dot: {
        width: 10,
        height: 10,
        backgroundColor: Colors.primary,
        borderRadius: 5,
    },

    message: {
        color: Colors.text,
        fontSize: 14,
        lineHeight: 21,
        marginVertical: 12,
    },

    date: {
        color: Colors.textSecondary,
        fontSize: 12,
    },

    readButton: {
        marginTop: 14,
        paddingVertical: 8,
    },

    readText: {
        color: Colors.primary,
        fontWeight: '600',
    },

    readStatus: {
        color: Colors.success,
        fontSize: 13,
        marginTop: 12,
    },

    empty: {
        alignItems: 'center',
        paddingVertical: 40,
        gap: 12,
    },

    error: {
        color: Colors.danger,
    },
});