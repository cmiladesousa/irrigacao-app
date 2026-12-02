// Importação do React:
import { useCallback, useState } from 'react';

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
    useFocusEffect,
} from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../../contexts/AuthContext';

import {
    dispositivoService,
    resolverIdentificador,
} from '../../../../services/dispositivo.service';

import { plantaService } from '../../../../services/planta.service';

import { Button } from '../../../../components/auth/Button';

import { Colors } from '../../../../constants/colors';

import { obterMensagemErro } from '../../../../utils/api-error';

import type { Dispositivo } from '../../../../types/dispositivo';

export default function AssociarDispositivo() {

    const { sessao } = useAuth();

    const { id } = useLocalSearchParams<{ id: string }>();

    const plantaId = Number(id);
    const usuarioId = sessao?.usuarioId;

    const [dispositivos, setDispositivos] =
        useState<Dispositivo[]>([]);

    const [selecionado, setSelecionado] =
        useState<string | null>(null);

    const [atual, setAtual] =
        useState<string | null>(null);

    const [possuiAssociacao, setPossuiAssociacao] =
        useState(false);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState('');

    useFocusEffect(
        useCallback(() => {

            let ativo = true;

            async function carregar() {

                try {

                    if (
                        !usuarioId ||
                        !Number.isInteger(plantaId) ||
                        plantaId <= 0
                    ) {
                        throw new Error('Planta inválida.');
                    }

                    const [lista, planta] = await Promise.all([

                        dispositivoService.listar(usuarioId),

                        plantaService.buscar(usuarioId, plantaId),
                    ]);

                    if (!ativo) return;

                    const identificador = resolverIdentificador(
                        planta.dispositivoId,
                        lista
                    );

                    setDispositivos(lista);
                    setAtual(identificador);
                    setSelecionado(identificador);

                    setPossuiAssociacao(
                        planta.dispositivoId != null
                    );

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

        }, [usuarioId, plantaId])
    );


    function voltar() {

        router.replace({
            pathname: '/plantas/[id]',
            params: { id: String(plantaId) },
        });
    }

    async function verificarAssociacaoAtual() {

        if (!possuiAssociacao) return;

        if (!atual) {

            throw new Error(
                'Não foi possível identificar o dispositivo atual.'
            );
        }

        const estado =
            await dispositivoService.consultarEstado(atual);

        if (
            !estado?.online ||
            estado.bombaLigada !== false
        ) {

            throw new Error(
                'Confirme que o dispositivo está conectado ' +
                'e a bomba desligada antes de alterar a associação.'
            );
        }
    }

    async function associar() {

        if (!usuarioId || !selecionado || salvando) return;

        setSalvando(true);
        setErro('');

        try {

            await verificarAssociacaoAtual();

            await dispositivoService.associar(
                usuarioId,
                plantaId,
                selecionado
            );

            voltar();

        } catch (error) {

            setErro(
                error instanceof Error &&
                error.message.startsWith('Confirme')
                    ? error.message
                    : obterMensagemErro(error)
            );

        } finally {

            setSalvando(false);
        }
    }

    async function desvincular() {

        if (!usuarioId || salvando) return;

        setSalvando(true);
        setErro('');

        try {

            await verificarAssociacaoAtual();

            await dispositivoService.desvincular(
                usuarioId,
                plantaId
            );

            voltar();

        } catch (error) {

            setErro(
                error instanceof Error &&
                error.message.startsWith('Confirme')
                    ? error.message
                    : obterMensagemErro(error)
            );

        } finally {

            setSalvando(false);
        }
    }

    if (carregando) {

        return (

            <View style={styles.center}>

                <ActivityIndicator
                    size="large"
                    color={Colors.primary}
                />

            </View>
        );
    }

    return (

        <ScrollView contentContainerStyle={styles.container}>

            <Text style={styles.title}>
                Selecione um dispositivo
            </Text>

            <Text style={styles.description}>
                Dispositivo atual: {
                    atual ??
                    (possuiAssociacao
                        ? 'Identificador indisponível'
                        : 'Nenhum')
                }
            </Text>

            {dispositivos.map(dispositivo => (

                <Pressable

                    key={dispositivo.identificador}

                    disabled={salvando}

                    onPress={() =>
                        setSelecionado(dispositivo.identificador)
                    }

                    style={[
                        styles.card,

                        selecionado === dispositivo.identificador
                            && styles.selected,
                    ]}
                >

                    <Ionicons
                        name="hardware-chip-outline"
                        size={28}
                        color={Colors.primary}
                    />

                    <Text style={styles.deviceName}>
                        {dispositivo.identificador}
                    </Text>

                    {selecionado === dispositivo.identificador && (

                        <Ionicons
                            name="checkmark-circle"
                            color={Colors.primary}
                            size={24}
                        />
                    )}

                </Pressable>

            ))}

            {dispositivos.length === 0 && (

                <Text style={styles.description}>
                    Nenhum dispositivo disponível na sua lista.
                </Text>

            )}

            {erro !== '' && (
                <Text style={styles.error}>{erro}</Text>
            )}

            <Button

                titulo="Associar dispositivo"

                carregando={salvando}

                disabled={
                    !selecionado ||
                    selecionado === atual
                }

                onPress={associar}
            />

            <Button
                titulo="Cadastrar outro dispositivo"
                disabled={salvando}
                onPress={() => router.push('/dispositivos')}
            />

            {possuiAssociacao && (

                <Pressable
                    style={styles.remove}
                    disabled={salvando}
                    onPress={desvincular}
                >

                    <Text style={styles.removeText}>
                        Desvincular dispositivo atual
                    </Text>

                </Pressable>

            )}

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
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },

    description: {
        color: Colors.textSecondary,
        fontSize: 15,
        lineHeight: 22,
    },

    card: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    selected: {
        borderColor: Colors.primary,
        backgroundColor: '#E8F5E9',
    },

    deviceName: {
        flex: 1,
        fontSize: 16,
        color: Colors.text,
        fontWeight: '600',
    },

    remove: {
        padding: 15,
        alignItems: 'center',
    },

    removeText: {
        color: Colors.danger,
        fontWeight: '600',
    },

    error: {
        color: Colors.danger,
    },
});