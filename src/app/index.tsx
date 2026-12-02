import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { Redirect } from 'expo-router';

import { useAuth } from '../contexts/AuthContext';
import { Colors } from '../constants/colors';

export default function Index() {

    const { autenticado, carregando } = useAuth();

    if (carregando) {

        return (

            <View style={styles.container}>

                <Text style={styles.title}>
                    Irrigação Inteligente
                </Text>

                <ActivityIndicator
                    size="large"
                    color={Colors.primary}
                />

                <Text style={styles.text}>
                    Carregando aplicativo...
                </Text>

            </View>
        );
    }

    if (autenticado) {
        return <Redirect href="/home" />;
    }

    return <Redirect href="/login" />;
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.background,
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: 24,
    },

    text: {
        marginTop: 16,
        color: Colors.textSecondary,
    },
});