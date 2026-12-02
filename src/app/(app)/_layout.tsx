import { Stack } from 'expo-router';

import { Colors } from '../../constants/colors';
import { AlertasProvider } from '../../contexts/AlertasContext';

export default function AppLayout() {

    return (

        <AlertasProvider>

            <Stack
                screenOptions={{

                    headerTintColor: Colors.primary,

                    headerStyle: {
                        backgroundColor: Colors.surface,
                    },

                    contentStyle: {
                        backgroundColor: Colors.background,
                    },
                }}
            >

                <Stack.Screen
                    name="(tabs)"
                    options={{
                        headerShown: false,
                    }}
                />

                <Stack.Screen
                    name="plantas/cadastro"
                    options={{
                        title: 'Cadastrar planta',
                    }}
                />

                <Stack.Screen
                    name="plantas/[id]/editar"
                    options={{
                        title: 'Editar planta',
                    }}
                />

                <Stack.Screen
                    name="plantas/[id]/index"
                    options={{
                        title: 'Detalhes da planta',
                    }}
                />

                <Stack.Screen
                    name="plantas/[id]/dispositivo"
                    options={{
                        title: 'Associar dispositivo',
                    }}
                />

                <Stack.Screen
                    name="dispositivos/index"
                    options={{
                        title: 'Meus dispositivos',
                    }}
                />

                <Stack.Screen
                    name="plantas/[id]/configuracoes"
                    options={{
                        title: 'Configurações da planta',
                    }}
                />

                <Stack.Screen
                    name="plantas/[id]/recomendacoes"
                    options={{
                        title: 'Recomendações',
                    }}
                />

            </Stack>

        </AlertasProvider>
    );
}