import {
    useEffect,
    useState,
} from 'react';

import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import {
    router,
    useLocalSearchParams,
} from 'expo-router';

import { useAuth } from '../../../../contexts/AuthContext';

import { plantaService } from '../../../../services/planta.service';

import { PlantaForm } from '../../../../components/plantas/PlantaForm';

import { Colors } from '../../../../constants/colors';

import { obterMensagemErro } from '../../../../utils/api-error';

import type {
    Planta,
    PlantaRequest,
} from '../../../../types/planta';

export default function EditarPlanta() {

    const { sessao } = useAuth();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const plantaId = Number(id);

    const usuarioId = sessao?.usuarioId;

    const [planta, setPlanta] = useState<Planta | null>(null);

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {

        let ativo = true;

        async function carregar() {

            setCarregando(true);
            setErro('');
            setPlanta(null);

            try {

                if (
                    !usuarioId ||
                    !Number.isInteger(plantaId) ||
                    plantaId <= 0
                ) {

                    throw new Error(
                        'Identificador de planta inválido.'
                    );
                }

                const dados = await plantaService.buscar(
                    usuarioId,
                    plantaId
                );

                if (ativo) {
                    setPlanta(dados);
                }

            } catch (error) {

                if (ativo) {

                    setErro(
                        obterMensagemErro(error)
                    );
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

    }, [usuarioId, plantaId]);

    async function salvar(dados: PlantaRequest) {

        if (!usuarioId || !planta) {
            throw new Error('Planta indisponível.');
        }

        await plantaService.atualizar(
            usuarioId,
            planta.id,
            dados
        );

        if (router.canGoBack()) {

            router.back();

        } else {

            router.replace('/home');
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

    if (erro || !planta) {

        return (

            <View style={styles.center}>

                <Text style={styles.error}>
                    {erro || 'Planta não encontrada.'}
                </Text>

            </View>
        );
    }

    return (

        <PlantaForm
            key={planta.id}
            planta={planta}
            tituloBotao="Salvar alterações"
            onSalvar={salvar}
        />

    );
}

const styles = StyleSheet.create({

    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: Colors.background,
    },

    error: {
        color: Colors.danger,
        textAlign: 'center',
        fontSize: 16,
    },
});