import { useState } from 'react';

import {
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';

import {
    router,
    useLocalSearchParams,
} from 'expo-router';

import { AuthContainer } from '../../components/auth/AuthContainer';
import { Input } from '../../components/auth/Input';
import { Button } from '../../components/auth/Button';

import { useAuth } from '../../contexts/AuthContext';
import { obterMensagemErro } from '../../utils/api-error';
import { Colors } from '../../constants/colors';

export default function Login() {

    const { login } = useAuth();

    const { cadastro } = useLocalSearchParams<{
        cadastro?: string;
    }>();

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    async function handleLogin() {

        if (carregando) {
            return;
        }

        setErro('');

        if (!email.trim() || !senha) {

            setErro('Preencha todos os campos.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

            setErro('Informe um e-mail válido.');
            return;
        }

        setCarregando(true);

        try {

            await login({
                email: email.trim(),
                senha,
            });

        } catch (error) {

            setErro(obterMensagemErro(error));

        } finally {

            setCarregando(false);
        }
    }

    return (

        <AuthContainer
            titulo="Bem-vindo"
            subtitulo="Entre na sua conta para acompanhar suas plantas."
        >

            {cadastro === 'ok' && !erro && (
                <Text style={styles.success}>
                    Conta criada com sucesso! Faça seu login.
                </Text>
            )}

            <Input
                label="E-mail"
                placeholder="seu@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!carregando}
            />

            <Input
                label="Senha"
                placeholder="Digite sua senha"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
                editable={!carregando}
                onSubmitEditing={handleLogin}
            />

            {erro !== '' && (
                <Text
                    style={styles.error}
                    accessibilityLiveRegion="polite"
                >
                    {erro}
                </Text>
            )}

            <Button
                titulo="Entrar"
                carregando={carregando}
                onPress={handleLogin}
            />

            <Pressable
                disabled={carregando}
                onPress={() => router.push('/cadastro')}
            >

                <Text style={styles.footer}>
                    Não possui uma conta?{' '}

                    <Text style={styles.link}>
                        Cadastre-se
                    </Text>

                </Text>

            </Pressable>

        </AuthContainer>
    );
}

const styles = StyleSheet.create({

    error: {
        color: Colors.danger,
        marginBottom: 16,
        textAlign: 'center',
    },

    success: {
        color: Colors.success,
        marginBottom: 16,
        textAlign: 'center',
    },

    footer: {
        marginTop: 24,
        textAlign: 'center',
        color: Colors.textSecondary,
        fontSize: 14,
    },

    link: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
});