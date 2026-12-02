export interface LoginRequest {
    email: string;
    senha: string;
}

export interface CadastroRequest {
    nome: string;
    email: string;
    senha: string;
}

export interface UsuarioResponse {
    id: number;
    nome: string;
    email: string;
}

export interface LoginResponse {
    usuarioId: number;
    nome: string;
    token: string;
    expiraEm: string;
}

export interface Sessao {
    usuarioId: number;
    nome: string;
    token: string;
    expiraEm: string;
}