import { useState } from 'react';

import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../../contexts/AuthContext';
import { Button } from '../../../components/auth/Button';

import { Colors } from '../../../constants/colors';
import { obterMensagemErro } from '../../../utils/api-error';

export default function Perfil() {

    const { sessao, logout } = useAuth();

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    async function handleLogout() {

        setCarregando(true);
        setErro('');

        try {

            await logout();

        } catch (error) {

            setErro(obterMensagemErro(error));

        } finally {

            setCarregando(false);
        }
    }

    return (

        <SafeAreaView style={styles.container}>

            <View style={styles.content}>

                <Text style={styles.title}>
                    Meu perfil
                </Text>

                <View style={styles.card}>

                    <View style={styles.avatar}>

                        <Ionicons
                            name="person-outline"
                            size={42}
                            color={Colors.primary}
                        />

                    </View>

                    <Text style={styles.nome}>
                        {sessao?.nome}
                    </Text>

                    <Text style={styles.info}>
                        Usuário #{sessao?.usuarioId}
                    </Text>

                    <Text style={styles.status}>
                        Sessão ativa
                    </Text>

                </View>

                {erro !== '' && (

                    <Text style={styles.error}>
                        {erro}
                    </Text>

                )}

                <Button
                    titulo="Sair da conta"
                    carregando={carregando}
                    onPress={handleLogout}
                />

            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: 24,
    },

    content: {
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 24,
    },

    card: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 18,
        alignItems: 'center',
        padding: 30,
        marginBottom: 24,
    },

    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#E8F5E9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },

    nome: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
        textAlign: 'center',
    },

    info: {
        marginTop: 8,
        color: Colors.textSecondary,
    },

    status: {
        marginTop: 16,
        color: Colors.success,
        fontWeight: '600',
    },

    error: {
        color: Colors.danger,
        marginBottom: 16,
    },
});