import type { ReactNode } from 'react';

import {
    View,
    Text,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '../../constants/colors';

interface AuthContainerProps {
    titulo: string;
    subtitulo: string;
    children: ReactNode;
}

export function AuthContainer({
    titulo,
    subtitulo,
    children,
}: AuthContainerProps) {

    return (

        <SafeAreaView style={styles.safeArea}>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={
                    Platform.OS === 'ios'
                        ? 'padding'
                        : undefined
                }
            >

                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                >

                    <View style={styles.header}>

                        <Text style={styles.brand}>
                            Irrigação Inteligente
                        </Text>

                        <Text style={styles.description}>
                            Monitoramento e cuidado das suas plantas
                        </Text>

                    </View>

                    <View style={styles.card}>

                        <Text style={styles.title}>
                            {titulo}
                        </Text>

                        <Text style={styles.subtitle}>
                            {subtitulo}
                        </Text>

                        {children}

                    </View>

                </ScrollView>

            </KeyboardAvoidingView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    flex: {
        flex: 1,
    },

    safeArea: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    container: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },

    header: {
        width: '100%',
        maxWidth: 420,
        alignItems: 'center',
        marginBottom: 32,
    },

    brand: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.primary,
        textAlign: 'center',
    },

    description: {
        fontSize: 14,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: 8,
    },

    card: {
        width: '100%',
        maxWidth: 420,
        padding: 24,
        backgroundColor: Colors.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 8,
    },

    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: Colors.textSecondary,
        marginBottom: 24,
    },
});