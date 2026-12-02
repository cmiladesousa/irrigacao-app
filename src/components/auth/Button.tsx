import {
    Pressable,
    Text,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { Colors } from '../../constants/colors';

interface ButtonProps {
    titulo: string;
    onPress: () => void;
    carregando?: boolean;
    disabled?: boolean;
}

export function Button({
    titulo,
    onPress,
    carregando = false,
    disabled = false,
}: ButtonProps) {

    const bloqueado = carregando || disabled;

    return (

        <Pressable
            accessibilityRole="button"
            accessibilityState={{
                disabled: bloqueado,
                busy: carregando,
            }}
            onPress={onPress}
            disabled={bloqueado}
            style={({ pressed }) => [
                styles.button,
                pressed && styles.pressed,
                bloqueado && styles.disabled,
            ]}
        >

            {carregando ? (

                <ActivityIndicator
                    color={Colors.white}
                />

            ) : (

                <Text style={styles.text}>
                    {titulo}
                </Text>

            )}

        </Pressable>
    );
}

const styles = StyleSheet.create({

    button: {
        minHeight: 52,
        backgroundColor: Colors.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },

    pressed: {
        opacity: 0.8,
    },

    disabled: {
        opacity: 0.6,
    },

    text: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
});