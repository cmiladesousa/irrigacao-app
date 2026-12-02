import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Colors } from '../../constants/colors';

interface Props {
    umidade: number | null;
    cor: string;
    tamanho?: number;
}

export function IndicadorUmidade({
    umidade,
    cor,
    tamanho = 220,
}: Props) {

    const largura = 14;

    const raio = (tamanho - largura) / 2;

    const circunferencia = 2 * Math.PI * raio;

    const valido =
        typeof umidade === 'number' &&
        Number.isFinite(umidade) &&
        umidade >= 0 &&
        umidade <= 100;

    const percentual = valido ? umidade : 0;

    const deslocamento =
        circunferencia * (1 - percentual / 100);

    return (

        <View style={{ width: tamanho, height: tamanho }}>

            <Svg width={tamanho} height={tamanho}>

                <Circle
                    cx={tamanho / 2}
                    cy={tamanho / 2}
                    r={raio}
                    stroke={Colors.border}
                    strokeWidth={largura}
                    fill="none"
                />

                {valido && (

                    <Circle
                        cx={tamanho / 2}
                        cy={tamanho / 2}
                        r={raio}
                        stroke={cor}
                        strokeWidth={largura}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={circunferencia}
                        strokeDashoffset={deslocamento}
                        rotation={-90}
                        origin={`${tamanho / 2}, ${tamanho / 2}`}
                    />

                )}

            </Svg>

            <View style={styles.content}>

                <Text style={[styles.value, { color: cor }]}>

                    {valido
                        ? `${percentual.toFixed(1)}%`
                        : '--'}

                </Text>

                <Text style={styles.label}>
                    Umidade do solo
                </Text>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    content: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },

    value: {
        fontSize: 40,
        fontWeight: 'bold',
    },

    label: {
        color: Colors.textSecondary,
        fontSize: 14,
        marginTop: 8,
    },
});