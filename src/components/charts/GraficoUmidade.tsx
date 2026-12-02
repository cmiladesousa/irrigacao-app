import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import Svg, {
    Line,
    Polyline,
    Circle,
    Text as SvgText,
} from 'react-native-svg';

import { Colors } from '../../constants/colors';

import type { LeituraUmidade } from '../../types/historico';

interface Props {
    leituras: LeituraUmidade[];
    minima?: number | null;
    maxima?: number | null;
}

export function GraficoUmidade({
    leituras,
    minima,
    maxima,
}: Props) {

    const largura = 360;
    const altura = 240;

    const esquerda = 42;
    const direita = 16;
    const superior = 20;
    const inferior = 40;

    const larguraUtil = largura - esquerda - direita;
    const alturaUtil = altura - superior - inferior;

    const dados = [...leituras].sort(
        (a, b) =>
            Date.parse(a.dataHora) - Date.parse(b.dataHora)
    );

    if (dados.length === 0) {

        return (

            <View style={styles.empty}>

                <Text style={styles.emptyText}>
                    Nenhuma leitura disponível neste período.
                </Text>

            </View>
        );
    }

    const tempoInicial = Date.parse(dados[0].dataHora);

    const tempoFinal = Date.parse(
        dados[dados.length - 1].dataHora
    );

    const intervalo = tempoFinal - tempoInicial;

    function x(tempo: number) {

        if (intervalo === 0) {
            return esquerda + larguraUtil / 2;
        }

        return esquerda +
            ((tempo - tempoInicial) / intervalo) * larguraUtil;
    }

    function y(umidade: number) {

        return superior +
            alturaUtil * (1 - umidade / 100);
    }

    function rotuloTempo(tempo: number) {

        const data = new Date(tempo);

        if (intervalo >= 86400000) {

            return data.toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
            });
        }

        return data.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    const pontos = dados.map(leitura =>

        `${x(Date.parse(leitura.dataHora))},${y(leitura.umidade)}`

    ).join(' ');

    const marcasY = [0, 20, 40, 60, 80, 100];

    const marcasX = intervalo === 0

        ? [tempoInicial]

        : [
            tempoInicial,
            tempoInicial + intervalo / 2,
            tempoFinal,
        ];

    return (

        <View style={styles.container}>

            <Svg
                width="100%"
                height={altura}
                viewBox={`0 0 ${largura} ${altura}`}
            >

                {marcasY.map(valor => (

                    <Line
                        key={`grid-${valor}`}
                        x1={esquerda}
                        y1={y(valor)}
                        x2={largura - direita}
                        y2={y(valor)}
                        stroke={Colors.border}
                        strokeWidth={1}
                    />

                ))}

                {marcasY.map(valor => (

                    <SvgText
                        key={`label-${valor}`}
                        x={esquerda - 8}
                        y={y(valor) + 4}
                        fontSize={10}
                        textAnchor="end"
                        fill={Colors.textSecondary}
                    >
                        {valor}%
                    </SvgText>

                ))}

                <Line
                    x1={esquerda}
                    y1={superior}
                    x2={esquerda}
                    y2={altura - inferior}
                    stroke={Colors.textSecondary}
                />

                <Line
                    x1={esquerda}
                    y1={altura - inferior}
                    x2={largura - direita}
                    y2={altura - inferior}
                    stroke={Colors.textSecondary}
                />

                {minima != null && minima >= 0 && minima <= 100 && (

                    <Line
                        x1={esquerda}
                        y1={y(minima)}
                        x2={largura - direita}
                        y2={y(minima)}
                        stroke={Colors.dry}
                        strokeWidth={1.5}
                        strokeDasharray="5 5"
                    />

                )}

                {maxima != null && maxima >= 0 && maxima <= 100 && (

                    <Line
                        x1={esquerda}
                        y1={y(maxima)}
                        x2={largura - direita}
                        y2={y(maxima)}
                        stroke={Colors.wet}
                        strokeWidth={1.5}
                        strokeDasharray="5 5"
                    />

                )}

                {dados.length > 1 && (

                    <Polyline
                        points={pontos}
                        fill="none"
                        stroke={Colors.primary}
                        strokeWidth={2.5}
                        strokeLinejoin="round"
                    />

                )}

                {dados.map((leitura, index) => (

                    <Circle
                        key={index}
                        cx={x(Date.parse(leitura.dataHora))}
                        cy={y(leitura.umidade)}
                        r={dados.length > 100 ? 1 : 2.5}
                        fill={Colors.primary}
                    />

                ))}

                {marcasX.map((tempo, index) => (

                    <SvgText
                        key={index}
                        x={x(tempo)}
                        y={altura - inferior + 20}
                        fontSize={10}
                        textAnchor="middle"
                        fill={Colors.textSecondary}
                    >
                        {rotuloTempo(tempo)}
                    </SvgText>

                ))}

            </Svg>

            <View style={styles.legend}>

                <Text style={{ color: Colors.primary }}>
                    ● Umidade
                </Text>

                {minima != null && (

                    <Text style={{ color: Colors.dry }}>
                        ┄ Mínima
                    </Text>

                )}

                {maxima != null && (

                    <Text style={{ color: Colors.wet }}>
                        ┄ Máxima
                    </Text>

                )}

            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        width: '100%',
    },

    empty: {
        minHeight: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },

    emptyText: {
        color: Colors.textSecondary,
        textAlign: 'center',
    },

    legend: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 16,
        marginBottom: 8,
    },
});