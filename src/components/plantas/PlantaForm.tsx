import { useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    StyleSheet,
} from 'react-native';

import { Input } from '../auth/Input';
import { Button } from '../auth/Button';

import { Colors } from '../../constants/colors';
import { obterMensagemErro } from '../../utils/api-error';

import type {
    Planta,
    PlantaRequest,
} from '../../types/planta';

interface PlantaFormProps {
    planta?: Planta;
    tituloBotao: string;
    onSalvar: (dados: PlantaRequest) => Promise<void>;
}

export function PlantaForm({
    planta,
    tituloBotao,
    onSalvar,
}: PlantaFormProps) {

    const [nome, setNome] = useState(
        planta?.nome ?? ''
    );

    const [especie, setEspecie] = useState(
        planta?.nomeEspecie ?? ''
    );

    const [minima, setMinima] = useState(
        planta?.umidadeMinima?.toString() ?? ''
    );

    const [ideal, setIdeal] = useState(
        planta?.umidadeIdeal?.toString() ?? ''
    );

    const [maxima, setMaxima] = useState(
        planta?.umidadeMaxima?.toString() ?? ''
    );

    const [intervalo, setIntervalo] = useState(
        planta?.intervaloSegundos?.toString() ?? ''
    );

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    async function handleSalvar() {

        if (carregando) {
            return;
        }

        setErro('');

        if (!nome.trim() || !especie.trim()) {

            setErro('Informe o nome e a espécie da planta.');
            return;
        }

        if (
            !minima.trim() ||
            !ideal.trim() ||
            !maxima.trim()
        ) {

            setErro('Informe os três limites de umidade.');
            return;
        }

        const valorMinimo = Number(minima.replace(',', '.'));
        const valorIdeal = Number(ideal.replace(',', '.'));
        const valorMaximo = Number(maxima.replace(',', '.'));

        const valores = [
            valorMinimo,
            valorIdeal,
            valorMaximo,
        ];

        if (
            valores.some(valor =>
                !Number.isFinite(valor) ||
                valor < 0 ||
                valor > 100
            )
        ) {

            setErro(
                'Os limites de umidade devem estar entre 0 e 100%.'
            );

            return;
        }

        if (
            valorMinimo > valorIdeal ||
            valorIdeal > valorMaximo
        ) {

            setErro(
                'A umidade mínima deve ser menor ou igual à ideal, ' +
                'e a ideal deve ser menor ou igual à máxima.'
            );

            return;
        }

        const valorIntervalo = intervalo.trim()
            ? Number(intervalo)
            : undefined;

        if (
            valorIntervalo !== undefined &&
            (
                !Number.isInteger(valorIntervalo) ||
                valorIntervalo < 5 ||
                valorIntervalo > 3600
            )
        ) {
            setErro(
                'O intervalo deve ser um número inteiro entre 5 e 3600 segundos.'
            );

            return;
        }

        const dados: PlantaRequest = {
            nome: nome.trim(),
            nomeEspecie: especie.trim(),

            umidadeMinima: valorMinimo,
            umidadeIdeal: valorIdeal,
            umidadeMaxima: valorMaximo,

            intervaloSegundos: valorIntervalo,
        };

        if (
            planta?.especieId != null &&
            planta.nomeEspecie === especie.trim()
        ) {
            dados.especieId = planta.especieId;
        }

        setCarregando(true);

        try {

            await onSalvar(dados);

        } catch (error) {

            setErro(obterMensagemErro(error));

        } finally {

            setCarregando(false);
        }
    }

    return (

        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >

            <View style={styles.section}>

                <Text style={styles.title}>
                    Informações da planta
                </Text>

                <Input
                    label="Nome da planta"
                    placeholder="Ex.: Minha samambaia"
                    value={nome}
                    onChangeText={setNome}
                    editable={!carregando}
                />

                <Input
                    label="Espécie"
                    placeholder="Ex.: Nephrolepis exaltata"
                    value={especie}
                    onChangeText={setEspecie}
                    editable={!carregando}
                />

            </View>

            <View style={styles.section}>

                <Text style={styles.title}>
                    Limites de umidade
                </Text>

                <Text style={styles.description}>
                    Defina os valores de acordo com as
                    necessidades da espécie cadastrada.
                </Text>

                <Input
                    label="Umidade mínima (%)"
                    placeholder="Ex.: 30"
                    value={minima}
                    onChangeText={setMinima}
                    keyboardType="decimal-pad"
                    editable={!carregando}
                />

                <Input
                    label="Umidade ideal (%)"
                    placeholder="Ex.: 50"
                    value={ideal}
                    onChangeText={setIdeal}
                    keyboardType="decimal-pad"
                    editable={!carregando}
                />

                <Input
                    label="Umidade máxima (%)"
                    placeholder="Ex.: 80"
                    value={maxima}
                    onChangeText={setMaxima}
                    keyboardType="decimal-pad"
                    editable={!carregando}
                />

            </View>

            <View style={styles.section}>

                <Text style={styles.title}>
                    Monitoramento
                </Text>

                <Input
                    label="Intervalo entre leituras (segundos)"
                    placeholder="Padrão do sistema"
                    value={intervalo}
                    onChangeText={setIntervalo}
                    keyboardType="number-pad"
                    editable={!carregando}
                />

                <Text style={styles.description}>

                    Informe um intervalo entre 5 segundos e 1 hora.
                    Após salvar a alteração, sincronize a configuração
                    com o ESP32 na tela de configurações da planta.

                </Text>
            </View>

            {erro !== '' && (

                <Text style={styles.error}>
                    {erro}
                </Text>

            )}

            <Button
                titulo={tituloBotao}
                carregando={carregando}
                onPress={handleSalvar}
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
    },

    section: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
    },

    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 20,
    },

    description: {
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 20,
        marginBottom: 16,
    },

    error: {
        fontSize: 14,
        color: Colors.danger,
        textAlign: 'center',
        marginBottom: 20,
    },
});