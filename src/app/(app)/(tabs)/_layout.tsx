import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../../../constants/colors';

import { useAlertas } from '../../../contexts/AlertasContext';

export default function TabsLayout() {

    const { naoLidos } = useAlertas();

    return (

        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarActiveTintColor: Colors.primary,

                tabBarInactiveTintColor: Colors.textSecondary,

                tabBarStyle: {
                    backgroundColor: Colors.surface,
                    borderTopColor: Colors.border,
                },

                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '500',
                },
            }}
        >

            <Tabs.Screen
                name="home"
                options={{
                    title: 'Início',

                    tabBarIcon: ({ focused, size }) => (
                        <Ionicons
                            name="home-outline"
                            color={focused ? Colors.primary : Colors.textSecondary}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="historico"
                options={{
                    title: 'Histórico',

                    tabBarIcon: ({ focused, size }) => (
                        <Ionicons
                            name="bar-chart-outline"
                            color={focused ? Colors.primary : Colors.textSecondary}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="notificacoes"

                options={{

                    title: 'Alertas',

                    tabBarBadge:
                        naoLidos > 0

                            ? naoLidos > 99
                                ? '99+'
                                : naoLidos

                            : undefined,

                    tabBarBadgeStyle: {
                        backgroundColor: Colors.danger,
                        color: Colors.white,
                    },

                    tabBarIcon: ({ focused, size }) => (

                        <Ionicons

                            name="notifications-outline"

                            color={
                                focused
                                    ? Colors.primary
                                    : Colors.textSecondary
                            }

                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="perfil"
                options={{
                    title: 'Perfil',

                    tabBarIcon: ({ focused, size }) => (
                        <Ionicons
                            name="person-outline"
                            color={focused ? Colors.primary : Colors.textSecondary}
                            size={size}
                        />
                    ),
                }}
            />

        </Tabs>
    );
}