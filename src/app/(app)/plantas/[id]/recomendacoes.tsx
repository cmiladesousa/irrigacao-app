import {
    useState,
    useCallback,
} from 'react';

import {
    View,
    Text,
    ScrollView,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import {
    useLocalSearchParams,
    useFocusEffect,
} from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../../contexts/AuthContext';

import { plantaService } from '../../../../services/planta.service';

import { recomendacaoService } from '../../../../services/recomendacao.service';

import { Button } from '../../../../components/auth/Button';
import { Input } from '../../../../components/auth/Input';

import { Colors } from '../../../../constants/colors';

import { obterMensagemErro } from '../../../../utils/api-error';

import type { Planta } from '../../../../types/planta';

import type {
    Coordenadas,
    Recomendacao,
    Clima,
} from '../../../../types/recomendacao';

export default function RecomendacoesPlanta() {

    const { sessao } = useAuth();

    const { id } = useLocalSearchParams<{ id: string }>();

    const plantaId = Number(id);
    const usuarioId = sessao?.usuarioId;

    const [planta, setPlanta] =
        useState<Planta | null>(null);

    const [recomendacoes, setRecomendacoes] =
        useState<Recomendacao[]>([]);

    const [clima, setClima] =
        useState<Clima | null>(null);

    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');

    const [coordenadas, setCoordenadas] =
        useState<Coordenadas | undefined>(undefined);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState('');
    const [erroLocalizacao, setErroLocalizacao] = useState('');

    const [revisao, setRevisao] = useState(0);

    useFocusEffect(

        useCallback(() => {

            let ativo = true;

            async function carregar() {

                setCarregando(true);
                setErro('');

                setClima(null);
                setRecomendacoes([]);

                try {

                    if (
                        !usuarioId ||
                        !Number.isInteger(plantaId) ||
                        plantaId <= 0
                    ) {

                        throw new Error('Planta inválida.');
                    }

                    const [dados, orientacoes, previsao] =
                        await Promise.allSettled([

                            plantaService.buscar(
                                usuarioId,
                                plantaId
                            ),

                            recomendacaoService.listar(
                                usuarioId,
                                plantaId,
                                coordenadas
                            ),

                            recomendacaoService.consultarClima(
                                usuarioId,
                                plantaId,
                                coordenadas
                            ),
                        ]);

                    if (!ativo) return;

                    const erros: string[] = [];

                    if (dados.status === 'fulfilled') {

                        setPlanta(dados.value);

                    } else {

                        setPlanta(null);

                        erros.push(
                            obterMensagemErro(dados.reason)
                        );
                    }

                    if (orientacoes.status === 'fulfilled') {

                        setRecomendacoes(orientacoes.value);

                    } else {

                        erros.push(

                            'Recomendações: ' +
                            obterMensagemErro(orientacoes.reason)
                        );
                    }

                    if (previsao.status === 'fulfilled') {

                        setClima(previsao.value);

                    } else {

                        erros.push(

                            'Clima: ' +
                            obterMensagemErro(previsao.reason)
                        );
                    }

                    setErro(erros.join('\n'));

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

        }, [usuarioId, plantaId, coordenadas, revisao])
    );

    function consultarLocalizacao() {

        setErroLocalizacao('');

        if (!latitude.trim() || !longitude.trim()) {

            setErroLocalizacao(
                'Informe a latitude e a longitude.'
            );

            return;
        }

        const lat = Number(latitude.replace(',', '.'));
        const lon = Number(longitude.replace(',', '.'));

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 ||
            lat > 90 ||
            lon < -180 ||
            lon > 180
        ) {

            setErroLocalizacao(
                'Latitude ou longitude inválida.'
            );

            return;
        }

        setCoordenadas({ lat, lon });
    }

    function removerLocalizacao() {

        setLatitude('');
        setLongitude('');

        setErroLocalizacao('');

        setCoordenadas(undefined);

        setRevisao(valor => valor + 1);
    }

    return (

        <ScrollView contentContainerStyle={styles.container}>

            <Text style={styles.title}>
                Recomendações
            </Text>

            {planta && (

                <>

                    <Text style={styles.plantName}>
                        {planta.nome}
                    </Text>

                    <Text style={styles.description}>
                        {planta.nomeEspecie}
                    </Text>

                </>

            )}

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Localização da planta
                </Text>

                <Text style={styles.description}>
                    Informe coordenadas aproximadas para incluir
                    a previsão meteorológica nas recomendações.
                </Text>

                <Input
                    label="Latitude"
                    placeholder="Ex.: -5.80"
                    value={latitude}
                    onChangeText={setLatitude}
                    keyboardType="default"
                />

                <Input
                    label="Longitude"
                    placeholder="Ex.: -35.20"
                    value={longitude}
                    onChangeText={setLongitude}
                    keyboardType="default"
                />

                {erroLocalizacao !== '' && (

                    <Text style={styles.error}>
                        {erroLocalizacao}
                    </Text>

                )}

                <Button
                    titulo="Consultar previsão"
                    disabled={carregando}
                    onPress={consultarLocalizacao}
                />

                <Button
                    titulo="Consultar sem localização"
                    disabled={carregando}
                    onPress={removerLocalizacao}
                />

                {coordenadas && (

                    <Text style={styles.description}>

                        Localização consultada: {
                            coordenadas.lat
                        }, {
                            coordenadas.lon
                        }

                    </Text>

                )}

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
                />

            ) : (

                <>

                    <View style={styles.card}>

                        <View style={styles.header}>

                            <Ionicons
                                name="partly-sunny-outline"
                                size={30}
                                color={Colors.warning}
                            />

                            <Text style={styles.sectionTitle}>
                                Previsão de hoje
                            </Text>

                        </View>

                        {clima?.disponivel ? (

                            <>

                                <View style={styles.weatherRow}>

                                    <View style={styles.weatherItem}>

                                        <Ionicons
                                            name="thermometer-outline"
                                            size={28}
                                            color={Colors.dry}
                                        />

                                        <Text style={styles.value}>

                                            {clima.temperaturaMaxima != null

                                                ? `${clima.temperaturaMaxima.toFixed(1)} °C`

                                                : '--'}

                                        </Text>

                                        <Text style={styles.description}>
                                            Temperatura máxima
                                        </Text>

                                    </View>

                                    <View style={styles.weatherItem}>

                                        <Ionicons
                                            name="rainy-outline"
                                            size={28}
                                            color={Colors.secondary}
                                        />

                                        <Text style={styles.value}>

                                            {clima.probabilidadeChuva != null

                                                ? `${clima.probabilidadeChuva}%`

                                                : '--'}

                                        </Text>

                                        <Text style={styles.description}>
                                            Probabilidade de chuva
                                        </Text>

                                    </View>

                                </View>

                                {clima.alertas.map((alerta, index) => (

                                    <View
                                        key={index}
                                        style={styles.weatherAlert}
                                    >

                                        <Text style={styles.warningTitle}>
                                            {alerta.titulo}
                                        </Text>

                                        <Text style={styles.description}>
                                            {alerta.mensagem}
                                        </Text>

                                    </View>
                                ))}

                            </>

                        ) : (

                            <Text style={styles.description}>

                                {clima?.mensagem ??

                                    (
                                        coordenadas

                                            ? 'Previsão meteorológica indisponível.'

                                            : 'Informe a localização para consultar o clima.'
                                    )}

                            </Text>

                        )}

                    </View>

                    <Text style={styles.sectionTitle}>
                        Orientações para sua planta
                    </Text>

                    {recomendacoes.length === 0 && (

                        <Text style={styles.description}>
                            Nenhuma recomendação disponível no momento.
                        </Text>

                    )}

                    {recomendacoes.map((item, index) => (

                        <View
                            key={index}
                            style={styles.card}
                        >

                            <View style={styles.header}>

                                <Ionicons
                                    name="bulb-outline"
                                    size={26}
                                    color={Colors.primary}
                                />

                                <Text style={styles.recommendationTitle}>
                                    {item.titulo}
                                </Text>

                            </View>

                            <Text style={styles.description}>
                                {item.mensagem}
                            </Text>

                        </View>

                    ))}

                </>

            )}

            <Button

                titulo="Atualizar recomendações"

                disabled={carregando}

                onPress={() =>
                    setRevisao(valor => valor + 1)
                }
            />

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        width: '100%',
        maxWidth: 700,
        alignSelf: 'center',
        padding: 20,
        paddingBottom: 40,
        gap: 16,
    },

    title: {
        fontSize: 28,
        color: Colors.text,
        fontWeight: 'bold',
    },

    plantName: {
        fontSize: 22,
        color: Colors.primary,
        fontWeight: '600',
    },

    description: {
        fontSize: 14,
        lineHeight: 22,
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

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    sectionTitle: {
        fontSize: 19,
        color: Colors.text,
        fontWeight: 'bold',
    },

    recommendationTitle: {
        flex: 1,
        fontSize: 17,
        color: Colors.text,
        fontWeight: '600',
    },

    weatherRow: {
        flexDirection: 'row',
        gap: 12,
    },

    weatherItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        gap: 8,
    },

    value: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },

    weatherAlert: {
        borderLeftWidth: 3,
        borderLeftColor: Colors.warning,
        backgroundColor: '#FFF8E1',
        padding: 12,
        gap: 6,
    },

    warningTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#946200',
    },

    error: {
        color: Colors.danger,
        lineHeight: 21,
    },
});