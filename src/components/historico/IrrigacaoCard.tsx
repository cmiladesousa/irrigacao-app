import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../../constants/colors';

import {
    formatarData,
    formatarDuracao,
} from '../../utils/formatacao';

import type {
    RegistroIrrigacao,
} from '../../types/historico';

const statusMap: Record<string, {
    texto: string;
    cor: string;
}> = {

    CONCLUIDA: {
        texto: 'Concluída',
        cor: Colors.success,
    },

    EM_EXECUCAO: {
        texto: 'Em execução na última observação',
        cor: Colors.secondary,
    },

    CONFIRMADO: {
        texto: 'Confirmada',
        cor: Colors.success,
    },

    AGUARDANDO_CONFIRMACAO: {
        texto: 'Aguardando confirmação',
        cor: Colors.warning,
    },

    SEM_CONFIRMACAO: {
        texto: 'Sem confirmação',
        cor: Colors.warning,
    },

    RECUSADO: {
        texto: 'Recusada',
        cor: Colors.danger,
    },

    ENVIO_INCERTO: {
        texto: 'Envio incerto',
        cor: Colors.warning,
    },

    SESSAO_ENCERRADA: {
        texto: 'Sessão encerrada',
        cor: Colors.offline,
    },
};

export function IrrigacaoCard({
    registro,
}: {
    registro: RegistroIrrigacao;
}) {

    const status = statusMap[registro.status] ?? {
        texto: registro.status,
        cor: Colors.offline,
    };

    const automatica = registro.tipo === 'AUTOMATICA';

    return (

        <View style={styles.card}>

            <View style={styles.header}>

                <Ionicons
                    name={automatica
                        ? 'flash-outline'
                        : 'water-outline'}
                    size={26}
                    color={Colors.primary}
                />

                <View style={{ flex: 1 }}>

                    <Text style={styles.title}>

                        Irrigação {
                            automatica ? 'automática' : 'manual'
                        }

                    </Text>

                    <Text style={[
                        styles.status,
                        { color: status.cor },
                    ]}>
                        {status.texto}
                    </Text>

                </View>

            </View>

            <Text style={styles.text}>
                Solicitação: {formatarData(registro.solicitadoEm)}
            </Text>

            <Text style={styles.text}>
                Início: {formatarData(registro.inicioEm)}
            </Text>

            <Text style={styles.text}>
                Término: {formatarData(registro.fimEm)}
            </Text>

            <Text style={styles.text}>
                Duração: {formatarDuracao(registro.duracaoMs)}
            </Text>

            {registro.motivo && (

                <Text style={styles.text}>
                    Motivo: {registro.motivo}
                </Text>

            )}

        </View>
    );
}

const styles = StyleSheet.create({

    card: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },

    title: {
        fontSize: 17,
        fontWeight: 'bold',
        color: Colors.text,
    },

    status: {
        fontSize: 13,
        fontWeight: '600',
        marginTop: 4,
    },

    text: {
        color: Colors.textSecondary,
        fontSize: 14,
        marginBottom: 6,
    },
});