import { useState } from 'react';

import {
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';

import { router } from 'expo-router';

import { AuthContainer } from '../../components/auth/AuthContainer';
import { Input } from '../../components/auth/Input';
import { Button } from '../../components/auth/Button';

import { useAuth } from '../../contexts/AuthContext';
import { obterMensagemErro } from '../../utils/api-error';
import { Colors } from '../../constants/colors';

export default function Cadastro() {

    const { cadastrar } = useAuth();

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    async function handleCadastro() {

        if (carregando) {
            return;
        }

        setErro('');

        if (
            !nome.trim() ||
            !email.trim() ||
            !senha ||
            !confirmacao
        ) {
            setErro('Preencha todos os campos.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

            setErro('Informe um e-mail válido.');
            return;
        }

        if (senha.length < 8) {

            setErro('A senha deve possuir pelo menos 8 caracteres.');
            return;
        }

        if (senha !== confirmacao) {

            setErro('As senhas informadas são diferentes.');
            return;
        }

        setCarregando(true);

        try {

            await cadastrar({
                nome: nome.trim(),
                email: email.trim(),
                senha,
            });

            router.replace({
                pathname: '/login',
                params: {
                    cadastro: 'ok',
                },
            });

        } catch (error) {

            setErro(obterMensagemErro(error));

        } finally {

            setCarregando(false);
        }
    }

    return (

        <AuthContainer
            titulo="Criar conta"
            subtitulo="Cadastre-se para começar a monitorar suas plantas."
        >

            <Input
                label="Nome"
                placeholder="Seu nome completo"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
                autoComplete="name"
                editable={!carregando}
            />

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
                placeholder="Mínimo de 8 caracteres"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                editable={!carregando}
            />

            <Input
                label="Confirmar senha"
                placeholder="Repita sua senha"
                value={confirmacao}
                onChangeText={setConfirmacao}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                editable={!carregando}
                onSubmitEditing={handleCadastro}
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
                titulo="Criar conta"
                carregando={carregando}
                onPress={handleCadastro}
            />

            <Pressable
                disabled={carregando}
                onPress={() => router.replace('/login')}
            >

                <Text style={styles.footer}>
                    Já possui uma conta?{' '}

                    <Text style={styles.link}>
                        Entrar
                    </Text>

                </Text>

            </Pressable>

        </AuthContainer>
    );
}

const styles = StyleSheet.create({

    error: {
        color: Colors.danger,
        textAlign: 'center',
        marginBottom: 16,
    },

    footer: {
        marginTop: 24,
        fontSize: 14,
        textAlign: 'center',
        color: Colors.textSecondary,
    },

    link: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
});