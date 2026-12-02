import {
    useState,
    useCallback,
} from 'react';

import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useFocusEffect } from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../contexts/AuthContext';

import { plantaService } from '../../../services/planta.service';
import { historicoService } from '../../../services/historico.service';

import { GraficoUmidade } from '../../../components/charts/GraficoUmidade';
import { IrrigacaoCard } from '../../../components/historico/IrrigacaoCard';

import { Colors } from '../../../constants/colors';
import { obterMensagemErro } from '../../../utils/api-error';

import type { Planta } from '../../../types/planta';

import type {
    LeituraUmidade,
    RegistroIrrigacao,
    PeriodoHistorico,
} from '../../../types/historico';

const periodos: {
    id: PeriodoHistorico;
    titulo: string;
}[] = [
    { id: '24H', titulo: '24 horas' },
    { id: '7D', titulo: '7 dias' },
    { id: '30D', titulo: '30 dias' },
    { id: 'TODOS', titulo: 'Todos' },
];

function limitePeriodo(periodo: PeriodoHistorico): number {

    const dia = 24 * 60 * 60 * 1000;

    switch (periodo) {

        case '24H':
            return Date.now() - dia;

        case '7D':
            return Date.now() - 7 * dia;

        case '30D':
            return Date.now() - 30 * dia;

        default:
            return -Infinity;
    }
}

export default function Historico() {

    const { sessao } = useAuth();

    const usuarioId = sessao?.usuarioId;

    const [plantas, setPlantas] = useState<Planta[]>([]);

    const [plantaId, setPlantaId] =
        useState<number | null>(null);

    const [leituras, setLeituras] =
        useState<LeituraUmidade[]>([]);

    const [irrigacoes, setIrrigacoes] =
        useState<RegistroIrrigacao[]>([]);

    const [periodo, setPeriodo] =
        useState<PeriodoHistorico>('7D');

    const [carregandoPlantas, setCarregandoPlantas] =
        useState(true);

    const [carregando, setCarregando] = useState(false);

    const [erroPlantas, setErroPlantas] = useState('');
    const [erro, setErro] = useState('');

    const [revisao, setRevisao] = useState(0);

    useFocusEffect(

        useCallback(() => {

            if (!usuarioId) return;

            const uid = usuarioId;

            let ativo = true;

            async function carregarPlantas() {

                setCarregandoPlantas(true);
                setErroPlantas('');

                try {

                    const lista = await plantaService.listar(uid);

                    if (!ativo) return;

                    setPlantas(lista);

                    setPlantaId(atual =>

                        lista.some(planta => planta.id === atual)

                            ? atual

                            : lista[0]?.id ?? null
                    );

                } catch (error) {

                    if (ativo) {
                        setErroPlantas(obterMensagemErro(error));
                    }

                } finally {

                    if (ativo) setCarregandoPlantas(false);
                }
            }

            void carregarPlantas();

            return () => {
                ativo = false;
            };

        }, [usuarioId, revisao])
    );

    useFocusEffect(

        useCallback(() => {

            if (!usuarioId || plantaId == null) return;

            const uid = usuarioId;
            const pid = plantaId;

            let ativo = true;

            async function carregarHistorico() {

                setCarregando(true);
                setErro('');
                setLeituras([]);
                setIrrigacoes([]);

                try {

                    const resultados = await Promise.allSettled([

                        historicoService.listarUmidade(uid, pid),

                        historicoService.listarIrrigacoes(uid, pid),
                    ]);

                    if (!ativo) return;

                    const [umidade, registros] = resultados;

                    const erros: string[] = [];

                    if (umidade.status === 'fulfilled') {

                        setLeituras(umidade.value);

                    } else {

                        erros.push(
                            'Umidade: ' +
                            obterMensagemErro(umidade.reason)
                        );
                    }

                    if (registros.status === 'fulfilled') {

                        setIrrigacoes(registros.value);

                    } else {

                        erros.push(
                            'Irrigações: ' +
                            obterMensagemErro(registros.reason)
                        );
                    }

                    setErro(erros.join('\n'));

                } finally {

                    if (ativo) setCarregando(false);
                }
            }

            void carregarHistorico();

            return () => {
                ativo = false;
            };

        }, [usuarioId, plantaId, revisao])
    );

    const planta = plantas.find(item => item.id === plantaId);

    const limite = limitePeriodo(periodo);

    const leiturasFiltradas = leituras.filter(

        leitura => Date.parse(leitura.dataHora) >= limite
    );

    function tempoIrrigacao(registro: RegistroIrrigacao) {

        const data =
            registro.solicitadoEm ?? registro.inicioEm;

        return data ? Date.parse(data) : NaN;
    }

    const irrigacoesFiltradas = irrigacoes.filter(registro =>

        periodo === 'TODOS' ||

        (
            Number.isFinite(tempoIrrigacao(registro)) &&
            tempoIrrigacao(registro) >= limite
        )

    ).sort((a, b) =>

        (tempoIrrigacao(b) || 0) -
        (tempoIrrigacao(a) || 0)
    );

    const quantidade = leiturasFiltradas.length;

    const estatisticas = quantidade > 0

        ? leiturasFiltradas.reduce(

            (acc, leitura) => ({

                minima: Math.min(acc.minima, leitura.umidade),

                maxima: Math.max(acc.maxima, leitura.umidade),

                soma: acc.soma + leitura.umidade,
            }),

            {
                minima: Infinity,
                maxima: -Infinity,
                soma: 0,
            }
        )

        : null;

    const registrosSemData = irrigacoes.filter(
        registro => !Number.isFinite(tempoIrrigacao(registro))
    ).length;

    function percentual(valor?: number) {

        return valor === undefined
            ? '--'
            : `${valor.toFixed(1)}%`;
    }

    return (

        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <ScrollView contentContainerStyle={styles.content}>

                <View style={styles.header}>

                    <Text style={styles.title}>
                        Histórico
                    </Text>

                    <Pressable

                        onPress={() =>
                            setRevisao(valor => valor + 1)
                        }

                        accessibilityLabel="Atualizar histórico"
                    >

                        <Ionicons
                            name="refresh-outline"
                            size={28}
                            color={Colors.primary}
                        />

                    </Pressable>

                </View>

                <Text style={styles.subtitle}>
                    Acompanhe a evolução das suas plantas.
                </Text>

                {carregandoPlantas && (

                    <ActivityIndicator color={Colors.primary} />

                )}

                {erroPlantas !== '' && (

                    <Text style={styles.error}>
                        {erroPlantas}
                    </Text>

                )}

                <Text style={styles.sectionTitle}>
                    Selecionar planta
                </Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.options}
                >

                    {plantas.map(item => (

                        <Pressable
                            key={item.id}

                            onPress={() => {
                                setLeituras([]);
                                setIrrigacoes([]);
                                setPlantaId(item.id);
                            }}

                            style={[
                                styles.option,

                                plantaId === item.id &&
                                styles.selected,
                            ]}
                        >

                            <Text style={[
                                styles.optionText,

                                plantaId === item.id &&
                                styles.selectedText,
                            ]}>
                                {item.nome}
                            </Text>

                        </Pressable>

                    ))}

                </ScrollView>

                {!carregandoPlantas &&
                    !erroPlantas &&
                    plantas.length === 0 && (

                    <Text style={styles.subtitle}>
                        Cadastre uma planta para visualizar seu histórico.
                    </Text>

                )}

                {planta && (

                    <>

                        <View style={styles.options}>

                            {periodos.map(item => (

                                <Pressable

                                    key={item.id}

                                    onPress={() =>
                                        setPeriodo(item.id)
                                    }

                                    style={[
                                        styles.option,

                                        periodo === item.id &&
                                        styles.selected,
                                    ]}
                                >

                                    <Text style={[
                                        styles.optionText,

                                        periodo === item.id &&
                                        styles.selectedText,
                                    ]}>
                                        {item.titulo}
                                    </Text>

                                </Pressable>

                            ))}

                        </View>

                        {erro !== '' && (

                            <Text style={styles.error}>
                                {erro}
                            </Text>

                        )}

                        {carregando ? (

                            <ActivityIndicator
                                size="large"
                                color={Colors.primary}
                                style={{ margin: 30 }}
                            />

                        ) : (

                            <>

                                <View style={styles.summary}>

                                    <View style={styles.summaryCard}>

                                        <Text style={styles.label}>
                                            Mínima
                                        </Text>

                                        <Text style={styles.value}>

                                            {percentual(
                                                estatisticas?.minima
                                            )}

                                        </Text>

                                    </View>

                                    <View style={styles.summaryCard}>

                                        <Text style={styles.label}>
                                            Média
                                        </Text>

                                        <Text style={styles.value}>

                                            {percentual(
                                                estatisticas
                                                    ? estatisticas.soma /
                                                      quantidade
                                                    : undefined
                                            )}

                                        </Text>

                                    </View>

                                    <View style={styles.summaryCard}>

                                        <Text style={styles.label}>
                                            Máxima
                                        </Text>

                                        <Text style={styles.value}>

                                            {percentual(
                                                estatisticas?.maxima
                                            )}

                                        </Text>

                                    </View>

                                </View>

                                <View style={styles.card}>

                                    <Text style={styles.sectionTitle}>
                                        Histórico de umidade
                                    </Text>

                                    <Text style={styles.label}>
                                        {quantidade} leituras no período
                                    </Text>

                                    <GraficoUmidade
                                        leituras={leiturasFiltradas}
                                        minima={planta.umidadeMinima}
                                        maxima={planta.umidadeMaxima}
                                    />

                                </View>

                                <Text style={styles.sectionTitle}>
                                    Registros de irrigação
                                </Text>

                                {registrosSemData > 0 &&
                                    periodo !== 'TODOS' && (

                                    <Text style={styles.subtitle}>
                                        Registros sem data identificada
                                        estão disponíveis no filtro Todos.
                                    </Text>

                                )}

                                {irrigacoesFiltradas.length === 0 && (

                                    <Text style={styles.subtitle}>
                                        Nenhum registro neste período.
                                    </Text>

                                )}

                                {irrigacoesFiltradas.map(
                                    (registro, index) => (

                                    <IrrigacaoCard
                                        key={registro.id ?? index}
                                        registro={registro}
                                    />

                                ))}

                            </>
                        )}

                    </>
                )}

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
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
        padding: 20,
        paddingBottom: 40,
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

    subtitle: {
        fontSize: 14,
        color: Colors.textSecondary,
        lineHeight: 21,
    },

    sectionTitle: {
        fontSize: 19,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 8,
    },

    options: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },

    option: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 20,
        backgroundColor: Colors.surface,
    },

    selected: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },

    optionText: {
        color: Colors.text,
        fontSize: 13,
    },

    selectedText: {
        color: Colors.white,
        fontWeight: '600',
    },

    summary: {
        flexDirection: 'row',
        gap: 8,
    },

    summaryCard: {
        flex: 1,
        padding: 14,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
    },

    label: {
        color: Colors.textSecondary,
        fontSize: 13,
    },

    value: {
        fontSize: 21,
        fontWeight: 'bold',
        color: Colors.primary,
        marginTop: 8,
    },

    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 16,
    },

    error: {
        color: Colors.danger,
        lineHeight: 21,
    },
});