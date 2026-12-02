import { Platform } from 'react-native';

const CANAL = 'alertas-irrigacao';

export const notificacaoService = {

    async solicitarPermissao(): Promise<boolean> {

        if (Platform.OS !== 'android') {
            return false;
        }

        const Notifications = await import('expo-notifications');

        Notifications.setNotificationHandler({

            handleNotification: async () => ({

                shouldShowBanner: true,
                shouldShowList: true,

                shouldPlaySound: false,
                shouldSetBadge: false,
            }),
        });

        await Notifications.setNotificationChannelAsync(
            CANAL,
            {
                name: 'Alertas de irrigação',

                importance:
                    Notifications.AndroidImportance.HIGH,
            }
        );

        const atual = await Notifications.getPermissionsAsync();

        if (atual.granted) {
            return true;
        }

        const permissao =
            await Notifications.requestPermissionsAsync();

        return permissao.granted;
    },

    async exibir(): Promise<void> {

        if (Platform.OS !== 'android') {
            return;
        }

        const Notifications = await import('expo-notifications');

        const permissao =
            await Notifications.getPermissionsAsync();

        if (!permissao.granted) {
            return;
        }

        await Notifications.scheduleNotificationAsync({

            content: {

                title: 'Irrigação Inteligente',

                body: 'Você possui um novo alerta de monitoramento.',

                sound: false,
            },

            trigger: {
                channelId: CANAL,
            },
        });
    },
};