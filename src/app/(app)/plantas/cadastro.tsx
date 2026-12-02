import { router } from 'expo-router';

import { useAuth } from '../../../contexts/AuthContext';

import { plantaService } from '../../../services/planta.service';

import { PlantaForm } from '../../../components/plantas/PlantaForm';

import type { PlantaRequest } from '../../../types/planta';

export default function CadastroPlanta() {

    const { sessao } = useAuth();

    async function cadastrar(dados: PlantaRequest) {

        if (!sessao) {
            throw new Error('Sessão indisponível.');
        }

        await plantaService.cadastrar(
            sessao.usuarioId,
            dados
        );

        router.replace('/home');
    }

    return (

        <PlantaForm
            tituloBotao="Cadastrar planta"
            onSalvar={cadastrar}
        />

    );
}