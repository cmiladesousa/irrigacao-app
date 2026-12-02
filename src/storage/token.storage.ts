import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { Sessao } from '../types/auth';

const SESSION_KEY = 'auth_session';

let sessaoWeb: Sessao | null = null;

export async function salvarSessao(
    sessao: Sessao
): Promise<void> {

    if (Platform.OS === 'web') {
        sessaoWeb = sessao;
        return;
    }

    await SecureStore.setItemAsync(
        SESSION_KEY,
        JSON.stringify(sessao)
    );
}

export async function obterSessao(): Promise<Sessao | null> {

    if (Platform.OS === 'web') {
        return sessaoWeb;
    }

    const dados = await SecureStore.getItemAsync(SESSION_KEY);

    return dados ? JSON.parse(dados) : null;
}

export async function removerSessao(): Promise<void> {

    if (Platform.OS === 'web') {
        sessaoWeb = null;
        return;
    }

    await SecureStore.deleteItemAsync(SESSION_KEY);
}

export async function obterToken(): Promise<string | null> {

    const sessao = await obterSessao();

    return sessao?.token ?? null;
}