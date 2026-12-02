import {
    View,
    Text,
    TextInput,
    StyleSheet,
} from 'react-native';

import type { TextInputProps } from 'react-native';

import { Colors } from '../../constants/colors';

interface InputProps extends TextInputProps {
    label: string;
    erro?: string;
}

export function Input({
    label,
    erro,
    style,
    ...props
}: InputProps) {

    return (

        <View style={styles.container}>

            <Text style={styles.label}>
                {label}
            </Text>

            <TextInput
                {...props}
                placeholderTextColor={Colors.textSecondary}
                accessibilityLabel={label}
                style={[
                    styles.input,
                    style,
                    erro ? styles.inputError : null,
                ]}
            />

            {erro && (
                <Text style={styles.error}>
                    {erro}
                </Text>
            )}

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        marginBottom: 16,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 8,
    },

    input: {
        minHeight: 52,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
        backgroundColor: Colors.surface,
        color: Colors.text,
        fontSize: 16,
    },

    inputError: {
        borderColor: Colors.danger,
    },

    error: {
        color: Colors.danger,
        fontSize: 12,
        marginTop: 5,
    },
});