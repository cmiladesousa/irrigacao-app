import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../../constants/colors';
import type { PlantaComEstado } from '../../types/planta';

interface PlantaCardProps {
    planta: PlantaComEstado;
    onEditar: () => void;
    onExcluir: () => void;
    onDetalhes: () => void;
}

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

export function PlantaCard({
    planta,
    onEditar,
    onExcluir,
    onDetalhes,
}: PlantaCardProps) {

    const monitoramento = planta.monitoramento;

    const umidade = monitoramento?.umidade;

    const possuiUmidade =
        typeof umidade === 'number' &&
        Number.isFinite(umidade) &&
        umidade >= 0 &&
        umidade <= 100;

    const estadoPadrao = {
        texto: 'Monitoramento indisponível',
        cor: Colors.offline,
    };

    const estado = monitoramento
        ? estados[monitoramento.estado] ?? estadoPadrao
        : estadoPadrao;

    const leituraDesatualizada =
        monitoramento?.leituraDesatualizada === true ||
        monitoramento?.online === false;

    const corUmidade = leituraDesatualizada
        ? Colors.offline
        : estado.cor;

    const statusDispositivo =
        planta.dispositivoId == null
            ? 'Nenhum dispositivo associado'
            : !monitoramento
                ? 'Estado do dispositivo indisponível'
                : monitoramento.online
                    ? 'Dispositivo conectado'
                    : 'Dispositivo desconectado';

    return (

        <View style={styles.card}>

            <View style={styles.header}>

                <View style={styles.iconContainer}>

                    <Ionicons
                        name="leaf-outline"
                        size={26}
                        color={Colors.primary}
                    />

                </View>

                <View style={styles.titleContainer}>

                    <Text style={styles.nome}>
                        {planta.nome}
                    </Text>

                    <Text style={styles.especie}>
                        {planta.nomeEspecie}
                    </Text>

                </View>

            </View>

            <View style={styles.umidadeHeader}>

                <Text style={styles.label}>
                    Umidade do solo
                </Text>

                <Text
                    style={[
                        styles.umidade,
                        { color: corUmidade },
                    ]}
                >
                    {possuiUmidade
                        ? `${umidade.toFixed(1)}%`
                        : '--'}
                </Text>

            </View>

            <View style={styles.progressBackground}>

                <View
                    style={[
                        styles.progress,
                        {
                            width: possuiUmidade
                                ? `${umidade}%`
                                : '0%',

                            backgroundColor: corUmidade,
                        },
                    ]}
                />

            </View>

            <Text
                style={[
                    styles.estado,
                    { color: corUmidade },
                ]}
            >
                {estado.texto}
            </Text>

            {possuiUmidade && leituraDesatualizada && (

                <Text style={styles.aviso}>
                    Última leitura disponível. Pode estar desatualizada.
                </Text>

            )}

            <View style={styles.deviceContainer}>

                <Ionicons
                    name="radio-outline"
                    size={16}
                    color={
                        monitoramento?.online
                            ? Colors.online
                            : Colors.offline
                    }
                />

                <Text style={styles.deviceText}>
                    {statusDispositivo}
                </Text>

            </View>

            <Pressable
                style={styles.detailsButton}
                onPress={onDetalhes}
                accessibilityRole="button"
            >

                <Text style={styles.detailsText}>
                    Ver detalhes
                </Text>

                <Ionicons
                    name="chevron-forward-outline"
                    size={20}
                    color={Colors.white}
                />

            </Pressable>

            <View style={styles.actions}>

                <Pressable
                    style={styles.editButton}
                    onPress={onEditar}
                    accessibilityRole="button"
                >

                    <Ionicons
                        name="create-outline"
                        size={18}
                        color={Colors.primary}
                    />

                    <Text style={styles.editText}>
                        Editar
                    </Text>

                </Pressable>

                <Pressable
                    style={styles.deleteButton}
                    onPress={onExcluir}
                    accessibilityRole="button"
                >

                    <Ionicons
                        name="trash-outline"
                        size={18}
                        color={Colors.danger}
                    />

                    <Text style={styles.deleteText}>
                        Excluir
                    </Text>

                </Pressable>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    card: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 18,
        padding: 20,
        marginBottom: 16,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },

    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 14,
        backgroundColor: '#E8F5E9',
        justifyContent: 'center',
        alignItems: 'center',
    },

    titleContainer: {
        flex: 1,
        marginLeft: 14,
    },

    nome: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },

    especie: {
        marginTop: 4,
        fontSize: 13,
        color: Colors.textSecondary,
    },

    umidadeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },

    label: {
        fontSize: 14,
        color: Colors.textSecondary,
    },

    umidade: {
        fontSize: 24,
        fontWeight: 'bold',
    },

    progressBackground: {
        height: 10,
        borderRadius: 6,
        backgroundColor: Colors.border,
        overflow: 'hidden',
    },

    progress: {
        height: '100%',
        borderRadius: 6,
    },

    estado: {
        marginTop: 12,
        fontSize: 14,
        fontWeight: '600',
    },

    aviso: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 6,
    },

    deviceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 12,
    },

    deviceText: {
        flex: 1,
        fontSize: 13,
        color: Colors.textSecondary,
    },

    actions: {
        flexDirection: 'row',
        gap: 20,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 16,
        marginTop: 20,
    },

    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
    },

    editText: {
        color: Colors.primary,
        fontWeight: '600',
    },

    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
    },

    deleteText: {
        color: Colors.danger,
        fontWeight: '600',
    },

    detailsButton: {
        backgroundColor: Colors.primary,
        borderRadius: 10,
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 20,
    },

    detailsText: {
        color: Colors.white,
        fontWeight: '600',
        fontSize: 14,
    },
});