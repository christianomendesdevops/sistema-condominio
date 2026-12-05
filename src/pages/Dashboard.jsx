import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from '../components/NavBar';

export function Dashboard() {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [idUnidade, setIdUnidade] = useState('');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [feedback, setFeedback] = useState({ tipo: '', texto: '' });

  // 1. Buscar unidades para preencher o <select>
  const { data: unidades = [] } = useQuery({
    queryKey: ['unidades'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('unidades')
        .select('id_unidade, numero, andar, blocos(nome)')
        .order('numero');
      if (error) throw error;
      return data;
    },
  });

  // 2. Buscar ocorrências (O RLS do Supabase já filtra automaticamente por perfil!)
  const { data: ocorrencias = [], isLoading, isError } = useQuery({
    queryKey: ['ocorrencias'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ocorrencias')
        .select('*, unidades(numero, blocos(nome))')
        .order('data_ocorrencia', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // 3. Mutação para criar nova ocorrência
  const criarOcorrencia = useMutation({
    mutationFn: async (novaOcorrencia) => {
      const { error } = await supabase.from('ocorrencias').insert([novaOcorrencia]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocorrencias'] });
      setTitulo('');
      setDescricao('');
      setIdUnidade('');
      setFeedback({ tipo: 'success', texto: 'Ocorrência registrada com sucesso!' });
    },
    onError: (err) => {
      setFeedback({ tipo: 'error', texto: 'Erro ao registrar: ' + err.message });
    },
  });

  // 4. Mutação para Admin atualizar status
  const atualizarStatus = useMutation({
    mutationFn: async ({ id, status }) => {
      const { error } = await supabase
        .from('ocorrencias')
        .update({ status })
        .eq('id_ocorrencia', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocorrencias'] });
      setFeedback({ tipo: 'success', texto: 'Status atualizado!' });
    },
  });

  // 5. Mutação para Admin deletar ocorrência
  const deletarOcorrencia = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase.from('ocorrencias').delete().eq('id_ocorrencia', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocorrencias'] });
      setFeedback({ tipo: 'success', texto: 'Ocorrência removida.' });
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ tipo: '', texto: '' });
    criarOcorrencia.mutate({
      id_unidade: idUnidade,
      user_id: user.id,
      titulo,
      descricao,
    });
  }

  return (
    <>
      <Navbar />
      <div className="container">
        {feedback.texto && (
          <div className={`alert ${feedback.tipo === 'error' ? 'alert-error' : 'alert-success'}`}>
            {feedback.texto}
          </div>
        )}

        {/* Formulário de Nova Ocorrência */}
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>Registrar Nova Ocorrência</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Unidade / Apartamento</label>
              <select required value={idUnidade} onChange={(e) => setIdUnidade(e.target.value)}>
                <option value="">Selecione a unidade...</option>
                {unidades.map((u) => (
                  <option key={u.id_unidade} value={u.id_unidade}>
                    {u.blocos?.nome} - Apto {u.numero} ({u.andar}º andar)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Título do Problema</label>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Vazamento na garagem, Lâmpada queimada no corredor"
              />
            </div>

            <div className="form-group">
              <label>Descrição Detalhada</label>
              <textarea
                rows="3"
                required
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva o ocorrido..."
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={criarOcorrencia.isPending}>
              {criarOcorrencia.isPending ? 'Enviando...' : 'Registrar Ocorrência'}
            </button>
          </form>
        </div>

        {/* Lista de Ocorrências */}
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>
            {isAdmin ? 'Todas as Ocorrências do Condomínio' : 'Minhas Ocorrências'}
          </h2>

          {isLoading && <p>Carregando ocorrências...</p>}
          {isError && <div className="alert alert-error">Erro ao carregar dados do servidor.</div>}

          {!isLoading && ocorrencias.length === 0 && (
            <p style={{ color: '#6b7280' }}>Nenhuma ocorrência encontrada.</p>
          )}

          {ocorrencias.length > 0 && (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Unidade</th>
                    <th>Título / Descrição</th>
                    <th>Status</th>
                    {isAdmin && <th>Ações (Admin)</th>}
                  </tr>
                </thead>
                <tbody>
                  {ocorrencias.map((oc) => (
                    <tr key={oc.id_ocorrencia}>
                      <td>{new Date(oc.data_ocorrencia).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                      <td>
                        <strong>{oc.unidades?.blocos?.nome}</strong> - Apto {oc.unidades?.numero}
                      </td>
                      <td>
                        <strong>{oc.titulo}</strong>
                        <p style={{ fontSize: '0.85rem', color: '#4b5563' }}>{oc.descricao}</p>
                      </td>
                      <td>
                        <span className={`badge badge-${oc.status}`}>
                          {oc.status.replace('_', ' ')}
                        </span>
                      </td>
                      {isAdmin && (
                        <td style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <select
                            value={oc.status}
                            onChange={(e) =>
                              atualizarStatus.mutate({ id: oc.id_ocorrencia, status: e.target.value })
                            }
                            style={{ padding: '0.35rem', borderRadius: '4px' }}
                          >
                            <option value="aberta">Aberta</option>
                            <option value="em_andamento">Em andamento</option>
                            <option value="resolvida">Resolvida</option>
                          </select>
                          <button
                            onClick={() => deletarOcorrencia.mutate(oc.id_ocorrencia)}
                            className="btn btn-danger"
                          >
                            Excluir
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
