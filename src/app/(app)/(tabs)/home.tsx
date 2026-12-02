import {
    useState,
    useCallback,
} from 'react';

import {
    View,
    Text,
    FlatList,
    Pressable,
    Alert,
    Platform,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    router,
    useFocusEffect,
} from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../contexts/AuthContext';
import { plantaService } from '../../../services/planta.service';

import { PlantaCard } from '../../../components/plantas/PlantaCard';

import { Colors } from '../../../constants/colors';
import { obterMensagemErro } from '../../../utils/api-error';

import type { PlantaComEstado } from '../../../types/planta';

export default function Home() {

    const { sessao } = useAuth();

    const usuarioId = sessao?.usuarioId;

    const [plantas, setPlantas] = useState<PlantaComEstado[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    const [revisao, setRevisao] = useState(0);

    function atualizar() {
        setRevisao(valor => valor + 1);
    }

    useFocusEffect(

        useCallback(() => {

            if (!usuarioId) {
                return;
            }

            let ativo = true;

            async function carregar() {

                setCarregando(true);
                setErro('');

                try {

                    const dados =
                        await plantaService.listarComEstado(
                            usuarioId!
                        );

                    if (ativo) {
                        setPlantas(dados);
                    }

                } catch (error) {

                    if (ativo) {
                        setErro(obterMensagemErro(error));
                    }

                } finally {

                    if (ativo) {
                        setCarregando(false);
                    }
                }
            }

            void carregar();

            return () => {
                ativo = false;
            };

        }, [usuarioId, revisao])
    );

    async function excluirPlanta(plantaId: number) {

        if (!usuarioId) {
            return;
        }

        try {

            await plantaService.excluir(
                usuarioId,
                plantaId
            );

            setPlantas(atuais =>
                atuais.filter(planta => planta.id !== plantaId)
            );

            atualizar();

        } catch (error) {

            setErro(obterMensagemErro(error));
        }
    }

    function confirmarExclusao(planta: PlantaComEstado) {

        const mensagem =
            `Deseja realmente excluir "${planta.nome}"?`;

        if (Platform.OS === 'web') {

            if (window.confirm(mensagem)) {
                void excluirPlanta(planta.id);
            }

            return;
        }

        Alert.alert(
            'Excluir planta',
            mensagem,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Excluir',
                    style: 'destructive',

                    onPress: () => {
                        void excluirPlanta(planta.id);
                    },
                },
            ]
        );
    }

    const plantasSecas = plantas.filter(planta =>

        planta.monitoramento?.estado === 'SOLO_SECO' &&
        planta.monitoramento?.online === true &&
        planta.monitoramento?.leituraDesatualizada === false

    ).length;

    const primeiroNome =
        sessao?.nome?.split(' ')[0] ?? 'Usuário';

    return (

        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <FlatList

                data={plantas}

                keyExtractor={planta => String(planta.id)}

                contentContainerStyle={styles.content}

                refreshing={carregando}

                onRefresh={atualizar}

                ListHeaderComponent={

                    <>

                        <View style={styles.brandContainer}>

                            <Ionicons
                                name="leaf-outline"
                                color={Colors.primary}
                                size={22}
                            />

                            <Text style={styles.brand}>
                                Irrigação Inteligente
                            </Text>

                            <Pressable
                                onPress={atualizar}
                                accessibilityLabel="Atualizar plantas"
                                style={{ marginLeft: 'auto' }}
                            >
                                <Ionicons
                                    name="refresh-outline"
                                    size={24}
                                    color={Colors.primary}
                                />
                            </Pressable>

                        </View>

                        <Text style={styles.title}>
                            Olá, {primeiroNome}!
                        </Text>

                        <Text style={styles.subtitle}>
                            Acompanhe e cuide das suas plantas.
                        </Text>

                        <View style={styles.summary}>

                            <View style={styles.summaryCard}>

                                <Ionicons
                                    name="leaf-outline"
                                    size={25}
                                    color={Colors.primary}
                                />

                                <Text style={styles.summaryValue}>
                                    {plantas.length}
                                </Text>

                                <Text style={styles.summaryLabel}>
                                    Plantas cadastradas
                                </Text>

                            </View>

                            <View style={styles.summaryCard}>

                                <Ionicons
                                    name="water-outline"
                                    size={25}
                                    color={Colors.dry}
                                />

                                <Text style={styles.summaryValue}>
                                    {plantasSecas}
                                </Text>

                                <Text style={styles.summaryLabel}>
                                    Solo seco confirmado
                                </Text>

                            </View>

                        </View>

                        <Pressable

                            style={styles.devicesButton}

                            onPress={() => router.push('/dispositivos')}
                        >

                            <Ionicons
                                name="hardware-chip-outline"
                                size={26}
                                color={Colors.primary}
                            />

                            <Text style={styles.devicesText}>
                                Meus dispositivos
                            </Text>

                            <Ionicons
                                name="chevron-forward-outline"
                                size={20}
                                color={Colors.primary}
                            />

                        </Pressable>

                        <View style={styles.sectionHeader}>

                            <Text style={styles.sectionTitle}>
                                Minhas plantas
                            </Text>

                            <Pressable
                                style={styles.addButton}
                                onPress={() =>
                                    router.push('/plantas/cadastro')
                                }
                            >

                                <Ionicons
                                    name="add"
                                    color={Colors.white}
                                    size={20}
                                />

                                <Text style={styles.addText}>
                                    Adicionar
                                </Text>

                            </Pressable>

                        </View>

                        {erro !== '' && (

                            <Text style={styles.error}>
                                {erro}
                            </Text>

                        )}

                    </>
                }

                renderItem={({ item }) => (

                    <PlantaCard

                        planta={item}

                        onDetalhes={() => router.push({

                            pathname: '/plantas/[id]',

                            params: {
                                id: String(item.id),
                            },
                        })}

                        onEditar={() => router.push({

                            pathname: '/plantas/[id]/editar',

                            params: {
                                id: String(item.id),
                            },
                        })}

                        onExcluir={() =>
                            confirmarExclusao(item)
                        }

                    />

                )}

                ListEmptyComponent={

                    carregando ? (

                        <ActivityIndicator
                            size="large"
                            color={Colors.primary}
                            style={{ marginTop: 30 }}
                        />

                    ) : erro ? undefined : (

                        <View style={styles.empty}>

                            <Ionicons
                                name="leaf-outline"
                                size={60}
                                color={Colors.primaryLight}
                            />

                            <Text style={styles.emptyTitle}>
                                Nenhuma planta cadastrada
                            </Text>

                            <Text style={styles.emptyText}>
                                Adicione sua primeira planta para
                                começar o monitoramento.
                            </Text>

                        </View>
                    )
                }
            />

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
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
    },

    brandContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 24,
    },

    brand: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.primary,
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: Colors.text,
    },

    subtitle: {
        fontSize: 15,
        color: Colors.textSecondary,
        marginTop: 6,
        marginBottom: 24,
    },

    summary: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 32,
    },

    summaryCard: {
        flex: 1,
        padding: 18,
        borderRadius: 16,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    summaryValue: {
        fontSize: 30,
        fontWeight: 'bold',
        color: Colors.text,
        marginTop: 12,
    },

    summaryLabel: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginTop: 4,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 18,
        gap: 10,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },

    addButton: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        padding: 10,
        gap: 4,
    },

    addText: {
        color: Colors.white,
        fontWeight: '600',
        fontSize: 13,
    },

    empty: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20,
    },

    emptyTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginTop: 16,
    },

    emptyText: {
        textAlign: 'center',
        color: Colors.textSecondary,
        fontSize: 14,
        marginTop: 8,
        lineHeight: 21,
    },

    error: {
        color: Colors.danger,
        marginBottom: 20,
    },

    devicesButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 14,
        padding: 18,
        gap: 12,
        marginBottom: 24,
    },

    devicesText: {
        flex: 1,
        color: Colors.text,
        fontSize: 16,
        fontWeight: '600',
    },
});