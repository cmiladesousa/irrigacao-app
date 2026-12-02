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

import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../contexts/AuthContext';

import { dispositivoService } from '../../../services/dispositivo.service';

import { Input } from '../../../components/auth/Input';
import { Button } from '../../../components/auth/Button';

import { Colors } from '../../../constants/colors';
import { obterMensagemErro } from '../../../utils/api-error';

import type {
    Dispositivo,
    EstadoDispositivo,
} from '../../../types/dispositivo';

interface DispositivoComEstado extends Dispositivo {
    monitoramento: EstadoDispositivo | null;
}

export default function Dispositivos() {

    const { sessao } = useAuth();

    const usuarioId = sessao?.usuarioId;

    const [identificador, setIdentificador] = useState('');

    const [dispositivos, setDispositivos] =
        useState<DispositivoComEstado[]>([]);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');

    const [revisao, setRevisao] = useState(0);

    useFocusEffect(

        useCallback(() => {

            let ativo = true;

            async function carregar() {

                if (!usuarioId) return;

                setCarregando(true);
                setErro('');

                try {

                    const lista =
                        await dispositivoService.listar(usuarioId);

                    const dados = await Promise.all(

                        lista.map(async dispositivo => {

                            let monitoramento = null;

                            try {

                                monitoramento =
                                    await dispositivoService.consultarEstado(
                                        dispositivo.identificador
                                    );

                            } catch {
                                // Não confundir falha de consulta
                                // com dispositivo desconectado.
                            }

                            return {
                                ...dispositivo,
                                monitoramento,
                            };
                        })
                    );

                    if (ativo) setDispositivos(dados);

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

        }, [usuarioId, revisao])
    );

    async function cadastrar() {

        if (!usuarioId || salvando) return;

        setErro('');
        setSucesso('');

        const id = identificador.trim();

        if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {

            setErro(
                'Use de 1 a 64 caracteres: letras, números, ' +
                'hífen ou sublinhado.'
            );

            return;
        }

        setSalvando(true);

        try {

            await dispositivoService.cadastrar(usuarioId, {
                identificador: id,
            });

            setIdentificador('');
            setSucesso('Dispositivo cadastrado com sucesso.');

            setRevisao(valor => valor + 1);

        } catch (error) {

            setErro(obterMensagemErro(error));

        } finally {

            setSalvando(false);
        }
    }

    return (

        <ScrollView contentContainerStyle={styles.container}>

            <View style={styles.card}>

                <Text style={styles.title}>
                    Cadastrar dispositivo
                </Text>

                <Text style={styles.description}>
                    Informe o identificador configurado no firmware
                    do seu ESP32.
                </Text>

                <Input
                    label="Identificador do ESP32"
                    placeholder="Ex.: ESP32_01"
                    value={identificador}
                    onChangeText={setIdentificador}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!salvando}
                />

                <Button
                    titulo="Cadastrar dispositivo"
                    carregando={salvando}
                    onPress={cadastrar}
                />

            </View>

            {erro !== '' && (
                <Text style={styles.error}>{erro}</Text>
            )}

            {sucesso !== '' && (
                <Text style={styles.success}>{sucesso}</Text>
            )}

            <Text style={styles.title}>
                Meus dispositivos
            </Text>

            <Button
                titulo="Atualizar dispositivos"
                disabled={carregando || salvando}
                onPress={() => setRevisao(valor => valor + 1)}
            />

            {carregando ? (

                <ActivityIndicator
                    color={Colors.primary}
                    size="large"
                    style={{ margin: 30 }}
                />

            ) : dispositivos.length === 0 ? (

                <Text style={styles.description}>
                    {erro
                        ? 'Não foi possível carregar os dispositivos.'
                        : 'Nenhum dispositivo cadastrado.'}
                </Text>

            ) : dispositivos.map(dispositivo => (

                <View
                    key={dispositivo.identificador}
                    style={styles.card}
                >

                    <Ionicons
                        name="hardware-chip-outline"
                        size={32}
                        color={Colors.primary}
                    />

                    <Text style={styles.deviceName}>
                        {dispositivo.identificador}
                    </Text>

                    <Text style={styles.description}>

                        {!dispositivo.monitoramento
                            ? 'Estado indisponível'
                            : dispositivo.monitoramento.online
                                ? 'Conectado'
                                : 'Desconectado'}

                    </Text>

                    <Text style={styles.description}>

                        Bomba: {
                            dispositivo.monitoramento?.bombaLigada === true
                                ? 'Ligada'
                                : dispositivo.monitoramento?.bombaLigada === false
                                    ? 'Desligada'
                                    : 'Estado desconhecido'
                        }

                    </Text>

                </View>
            ))}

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

    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 20,
    },

    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 12,
    },

    deviceName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginVertical: 12,
    },

    description: {
        color: Colors.textSecondary,
        fontSize: 14,
        lineHeight: 22,
        marginBottom: 12,
    },

    error: {
        color: Colors.danger,
    },

    success: {
        color: Colors.success,
    },
});