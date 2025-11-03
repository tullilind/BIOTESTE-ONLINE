// API Configuration
const API_USERS = "https://script.google.com/macros/s/AKfycbwWSYUpViDSOV1yaV8fcJW5oSdVsk37-3C89yyS1HontfVlqQj3VemBszurNOYjwyY/exec";
const API_DATABASE = "https://script.google.com/macros/s/AKfycbynOTZfTdeHl4ScJPbij4qCD4fKneivjBmrD3PWX3P5QhPKwGbBFc9gglC38KRAE7GM/exec";
const API_CODE = "https://script.google.com/macros/s/AKfycbx-C5tqpCALtgFGvBdklg9oWuDPoIdrYCxenph7VlyZlRRD6kSv9lpvXmdE63tDXRUK/exec";
const API_FEEDBACK = "https://script.google.com/macros/s/AKfycbwB-UmAwG0_7oqAs8DEhWIkcKOENRxVZHuKijbhGWyjT2RAGyx3LdbzWWwRhSwYBl2D/exec";
const API_ATENDIMENTOS = "https://script.google.com/macros/s/AKfycbwCItdCTHB-s1JEMO6J192EqUITle5DB6n9zaoqsN_PmoavuPBXmZ00p8fAqS3xzaxYIQ/exec";
const API_KEY = "1526";

export interface User {
  id: string;
  nome_completo: string;
  celular: string;
  unidade: string;
  email: string;
  acesso_adm: string;
  secretario: string;
  qualidade: string;
  apis_login: string;
  ode_celular: string;
  senha_para_login: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  status: string;
  mensagem: string;
  dados?: User;
}

export interface Atendimento {
  id: number;
  data_registro: string;
  data_resultado?: string;
  nome_cliente: string;
  celular_cliente: string;
  nome_unidade?: string;
  nome_atendente?: string;
}

export interface AtendimentoResponse {
  status: string;
  mensagem: string;
  dados?: Atendimento | Atendimento[];
}

export interface DatabaseResponse {
  success: boolean;
  message: string;
  totalRows: number;
  returnedRows: number;
  page: number;
  limit: number;
  data: Atendimento[];
  statusCode: number;
  reportUrl?: string;
}

// User API
export const userApi = {
  login: async (celular: string, senha: string): Promise<LoginResponse> => {
    const url = `${API_USERS}?acao=login&api_key=${API_KEY}&celular=${encodeURIComponent(celular)}&senha=${encodeURIComponent(senha)}`;
    const response = await fetch(url);
    return response.json();
  },

  getUser: async (celular: string): Promise<LoginResponse> => {
    const url = `${API_USERS}?acao=getUsuario&api_key=${API_KEY}&celular=${encodeURIComponent(celular)}`;
    const response = await fetch(url);
    return response.json();
  },

  getUserById: async (id: string): Promise<LoginResponse> => {
    const url = `${API_USERS}?acao=getUsuarioById&api_key=${API_KEY}&id=${id}`;
    const response = await fetch(url);
    return response.json();
  },

  listUsers: async (): Promise<{ status: string; mensagem: string; dados: User[] }> => {
    const url = `${API_USERS}?acao=listarUsuarios&api_key=${API_KEY}`;
    const response = await fetch(url);
    return response.json();
  },

  addUser: async (userData: {
    nome_completo: string;
    celular: string;
    senha: string;
    email?: string;
    unidade?: string;
    acesso_adm?: string;
  }): Promise<{ status: string; mensagem: string; dados?: { id: number } }> => {
    const params = new URLSearchParams({
      acao: 'adicionarUsuario',
      api_key: API_KEY,
      ...userData,
    });
    const url = `${API_USERS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },

  updateUser: async (id: string, userData: Partial<User>): Promise<{ status: string; mensagem: string }> => {
    const params = new URLSearchParams({
      acao: 'atualizarUsuario',
      api_key: API_KEY,
      id,
      ...userData as any,
    });
    const url = `${API_USERS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },

  recuperarSenha: async (email: string): Promise<{ status: string; mensagem: string; dados?: { token: string } }> => {
    const params = new URLSearchParams({
      acao: 'recuperarSenha',
      api_key: API_KEY,
      email,
    });
    const url = `${API_USERS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },

  resetarSenha: async (token: string, nova_senha: string): Promise<{ status: string; mensagem: string }> => {
    const params = new URLSearchParams({
      acao: 'resetarSenha',
      api_key: API_KEY,
      token,
      nova_senha,
    });
    const url = `${API_USERS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },

  sendAccessCode: async (email: string, id?: string): Promise<{ status: string; mensagem: string; dados?: { codigo: string; salvo: boolean } }> => {
    const params = new URLSearchParams({
      acao: 'enviarCodigo',
      api_key: API_KEY,
      email,
    });
    if (id) params.append('id', id);
    const url = `${API_CODE}?${params}`;
    const response = await fetch(url);
    return response.json();
  },
};

// Database API
export const databaseApi = {
  getAll: async (): Promise<DatabaseResponse> => {
    const url = `${API_DATABASE}?key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    console.log('Database API response:', data);
    return data;
  },

  getPaginated: async (page: number = 1, limit: number = 200): Promise<DatabaseResponse> => {
    const url = `${API_DATABASE}?key=${API_KEY}&page=${page}&limit=${limit}`;
    const response = await fetch(url);
    const data = await response.json();
    console.log('Database API paginated response:', data);
    return data;
  },
};

// Atendimentos API
export const atendimentosApi = {
  setup: async (): Promise<{ status: string; mensagem: string; dados?: any }> => {
    const url = `${API_ATENDIMENTOS}?acao=setup`;
    const response = await fetch(url);
    return response.json();
  },

  registrar: async (dados: {
    nome_cliente: string;
    celular_cliente: string;
    nome_unidade?: string;
    nome_atendente?: string;
    data_resultado?: string;
  }): Promise<AtendimentoResponse> => {
    const params = new URLSearchParams({
      acao: 'registrarAtendimento',
      api_key: API_KEY,
      ...dados as any,
    });
    const url = `${API_ATENDIMENTOS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },

  listar: async (limite: number = 100): Promise<AtendimentoResponse> => {
    const params = new URLSearchParams({
      acao: 'listarAtendimentos',
      api_key: API_KEY,
      limite: limite.toString(),
    });
    const url = `${API_ATENDIMENTOS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },

  buscar: async (id: number): Promise<AtendimentoResponse> => {
    const params = new URLSearchParams({
      acao: 'buscarAtendimento',
      api_key: API_KEY,
      id: id.toString(),
    });
    const url = `${API_ATENDIMENTOS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },

  limparAntigos: async (): Promise<{ status: string; mensagem: string; dados?: any }> => {
    const params = new URLSearchParams({
      acao: 'limparAntigos',
      api_key: API_KEY,
    });
    const url = `${API_ATENDIMENTOS}?${params}`;
    const response = await fetch(url);
    return response.json();
  },
};

// Feedback API
export const feedbackApi = {
  enviar: async (dados: {
    email: string;
    nome?: string;
    mensagem?: string;
    titulo_pesquisa?: string;
    data_pesquisa?: string;
  }): Promise<{ status: string; mensagem: string; dados?: any }> => {
    const params = new URLSearchParams({
      acao: 'enviarFeedback',
      api_key: API_KEY,
      ...dados as any,
    });
    const url = `${API_FEEDBACK}?${params}`;
    const response = await fetch(url);
    return response.json();
  },
};

// Export to CSV utility
export const exportToCSV = (data: any[], filename: string = 'export.csv') => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header]?.toString() || '';
        return `"${value.replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};
