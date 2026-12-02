import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import {
    AuthProvider,
    useAuth,
} from '../contexts/AuthContext';

import { Colors } from '../constants/colors';

function RootNavigator() {

  const { autenticado, carregando } = useAuth();

    return (

        <Stack
            screenOptions={{
                headerShown: false,

                contentStyle: {
                    backgroundColor: Colors.background,
                },
            }}
        >

            <Stack.Screen name="index" />

            <Stack.Protected
                guard={!carregando && !autenticado}
            >

                <Stack.Screen name="(auth)" />

            </Stack.Protected>

            <Stack.Protected
                guard={!carregando && autenticado}
            >

                <Stack.Screen name="(app)" />

            </Stack.Protected>

        </Stack>
    );
}

export default function RootLayout() {

    return (

        <AuthProvider>

            <StatusBar style="dark" />

            <RootNavigator />

        </AuthProvider>
    );
}