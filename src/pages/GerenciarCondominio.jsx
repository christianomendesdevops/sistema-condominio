import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Navbar } from '../components/NavBar';
import { Toast } from '../components/Toast';

export function GerenciarCondominio() {
  const queryClient = useQueryClient();
  const [msg, setMsg] = useState('');

  // Estados Blocos
  const [editBlocoId, setEditBlocoId] = useState(null);
  const [nomeBloco, setNomeBloco] = useState('');
  const [descBloco, setDescBloco] = useState('');

  // Estados Unidades
  const [editUnidadeId, setEditUnidadeId] = useState(null);
  const [blocoUnidade, setBlocoUnidade] = useState('');
  const [numUnidade, setNumUnidade] = useState('');
  const [andarUnidade, setAndarUnidade] = useState('');

  // Estados Moradores
  const [editMoradorId, setEditMoradorId] = useState(null);
  const [unidadeMorador, setUnidadeMorador] = useState('');
  const [nomeMorador, setNomeMorador] = useState('');
  const [telMorador, setTelMorador] = useState('');

  // Consultas
  const { data: blocos = [] } = useQuery({
    queryKey: ['blocos'],
    queryFn: async () => {
      const { data } = await supabase.from('blocos').select('*').order('nome');
      return data || [];
    },
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ['unidades'],
    queryFn: async () => {
      const { data } = await supabase.from('unidades').select('*, blocos(nome)').order('numero');
      return data || [];
    },
  });

  const { data: moradores = [] } = useQuery({
    queryKey: ['moradores'],
    queryFn: async () => {
      const { data } = await supabase
        .from('moradores')
        .select('*, unidades(numero, blocos(nome))')
        .order('nome');
      return data || [];
    },
  });

  // --- MUTAÇÕES BLOCOS ---
  const salvarBloco = useMutation({
    mutationFn: async () => {
      if (editBlocoId) {
        const { error } = await supabase
          .from('blocos')
          .update({ nome: nomeBloco, descricao: descBloco })
          .eq('id_bloco', editBlocoId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('blocos')
          .insert([{ nome: nomeBloco, descricao: descBloco }]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocos'] });
      cancelarEdicaoBloco();
      setMsg(editBlocoId ? 'Bloco atualizado com sucesso!' : 'Bloco cadastrado com sucesso!');
    },
  });

  function iniciarEdicaoBloco(bloco) {
    setEditBlocoId(bloco.id_bloco);
    setNomeBloco(bloco.nome);
    setDescBloco(bloco.descricao || '');
  }

  function cancelarEdicaoBloco() {
    setEditBlocoId(null);
    setNomeBloco('');
    setDescBloco('');
  }

  // --- MUTAÇÕES UNIDADES ---
  const salvarUnidade = useMutation({
    mutationFn: async () => {
      const payload = { id_bloco: blocoUnidade, numero: numUnidade, andar: Number(andarUnidade) };
      if (editUnidadeId) {
        const { error } = await supabase
          .from('unidades')
          .update(payload)
          .eq('id_unidade', editUnidadeId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('unidades').insert([payload]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unidades'] });
      cancelarEdicaoUnidade();
      setMsg(editUnidadeId ? 'Unidade atualizada com sucesso!' : 'Unidade cadastrada com sucesso!');
    },
  });

  function iniciarEdicaoUnidade(unidade) {
    setEditUnidadeId(unidade.id_unidade);
    setBlocoUnidade(unidade.id_bloco);
    setNumUnidade(unidade.numero);
    setAndarUnidade(unidade.andar);
  }

  function cancelarEdicaoUnidade() {
    setEditUnidadeId(null);
    setBlocoUnidade('');
    setNumUnidade('');
    setAndarUnidade('');
  }

  // --- MUTAÇÕES MORADORES ---
  const salvarMorador = useMutation({
    mutationFn: async () => {
      const payload = { id_unidade: unidadeMorador, nome: nomeMorador, telefone: telMorador };
      if (editMoradorId) {
        const { error } = await supabase
          .from('moradores')
          .update(payload)
          .eq('id_morador', editMoradorId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('moradores').insert([payload]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moradores'] });
      cancelarEdicaoMorador();
      setMsg(editMoradorId ? 'Morador atualizado com sucesso!' : 'Morador cadastrado com sucesso!');
    },
  });

  function iniciarEdicaoMorador(morador) {
    setEditMoradorId(morador.id_morador);
    setUnidadeMorador(morador.id_unidade || '');
    setNomeMorador(morador.nome);
    setTelMorador(morador.telefone || '');
  }

  function cancelarEdicaoMorador() {
    setEditMoradorId(null);
    setUnidadeMorador('');
    setNomeMorador('');
    setTelMorador('');
  }

  // Exclusão genérica
  async function handleDelete(tabela, idColuna, idValor, queryKey) {
    await supabase.from(tabela).delete().eq(idColuna, idValor);
    queryClient.invalidateQueries({ queryKey: [queryKey] });
    setMsg('Registro excluído.');
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 style={{ marginBottom: '1rem' }}>Administração do Condomínio</h1>
        <Toast mensagem={msg} onClose={() => setMsg('')} />


        {/* 1. BLOCOS */}
        <div className="card">
          <h2>1. Blocos</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              salvarBloco.mutate();
            }}
            style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '1rem 0' }}
          >
            <input
              type="text"
              required
              placeholder="Nome (Ex: Bloco A)"
              value={nomeBloco}
              onChange={(e) => setNomeBloco(e.target.value)}
              style={{ padding: '0.5rem', flex: 1 }}
            />
            <input
              type="text"
              placeholder="Descrição (Ex: Torre Norte)"
              value={descBloco}
              onChange={(e) => setDescBloco(e.target.value)}
              style={{ padding: '0.5rem', flex: 2 }}
            />
            <button type="submit" className="btn btn-primary">
              {editBlocoId ? 'Salvar Alteração' : 'Adicionar Bloco'}
            </button>
            {editBlocoId && (
              <button type="button" onClick={cancelarEdicaoBloco} className="btn btn-secondary">
                Cancelar
              </button>
            )}
          </form>

          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Descrição</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {blocos.map((b) => (
                <tr key={b.id_bloco}>
                  <td><strong>{b.nome}</strong></td>
                  <td>{b.descricao}</td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    <button onClick={() => iniciarEdicaoBloco(b)} className="btn btn-warning">
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete('blocos', 'id_bloco', b.id_bloco, 'blocos')}
                      className="btn btn-danger"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 2. UNIDADES */}
        <div className="card">
          <h2>2. Unidades (Apartamentos)</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              salvarUnidade.mutate();
            }}
            style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '1rem 0' }}
          >
            <select
              required
              value={blocoUnidade}
              onChange={(e) => setBlocoUnidade(e.target.value)}
              style={{ padding: '0.5rem', flex: 1 }}
            >
              <option value="">Selecione o Bloco...</option>
              {blocos.map((b) => (
                <option key={b.id_bloco} value={b.id_bloco}>{b.nome}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Número (Ex: 101)"
              value={numUnidade}
              onChange={(e) => setNumUnidade(e.target.value)}
              style={{ padding: '0.5rem', flex: 1 }}
            />
            <input
              type="number"
              required
              placeholder="Andar (Ex: 1)"
              value={andarUnidade}
              onChange={(e) => setAndarUnidade(e.target.value)}
              style={{ padding: '0.5rem', width: '130px' }}
            />
            <button type="submit" className="btn btn-primary">
              {editUnidadeId ? 'Salvar Alteração' : 'Adicionar Unidade'}
            </button>
            {editUnidadeId && (
              <button type="button" onClick={cancelarEdicaoUnidade} className="btn btn-secondary">
                Cancelar
              </button>
            )}
          </form>

          <table>
            <thead>
              <tr>
                <th>Bloco</th>
                <th>Número</th>
                <th>Andar</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {unidades.map((u) => (
                <tr key={u.id_unidade}>
                  <td>{u.blocos?.nome}</td>
                  <td><strong>{u.numero}</strong></td>
                  <td>{u.andar}º</td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    <button onClick={() => iniciarEdicaoUnidade(u)} className="btn btn-warning">
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete('unidades', 'id_unidade', u.id_unidade, 'unidades')}
                      className="btn btn-danger"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 3. MORADORES */}
        <div className="card">
          <h2>3. Moradores</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              salvarMorador.mutate();
            }}
            style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '1rem 0' }}
          >
            <select
              required
              value={unidadeMorador}
              onChange={(e) => setUnidadeMorador(e.target.value)}
              style={{ padding: '0.5rem', flex: 1 }}
            >
              <option value="">Selecione a Unidade...</option>
              {unidades.map((u) => (
                <option key={u.id_unidade} value={u.id_unidade}>
                  {u.blocos?.nome} - Apto {u.numero}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Nome do Morador"
              value={nomeMorador}
              onChange={(e) => setNomeMorador(e.target.value)}
              style={{ padding: '0.5rem', flex: 1 }}
            />
            <input
              type="text"
              placeholder="Telefone (Ex: 33 99999-9999)"
              value={telMorador}
              onChange={(e) => setTelMorador(e.target.value)}
              style={{ padding: '0.5rem', flex: 1 }}
            />
            <button type="submit" className="btn btn-primary">
              {editMoradorId ? 'Salvar Alteração' : 'Adicionar Morador'}
            </button>
            {editMoradorId && (
              <button type="button" onClick={cancelarEdicaoMorador} className="btn btn-secondary">
                Cancelar
              </button>
            )}
          </form>

          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Unidade</th>
                <th>Telefone</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {moradores.map((m) => (
                <tr key={m.id_morador}>
                  <td><strong>{m.nome}</strong></td>
                  <td>{m.unidades?.blocos?.nome} - Apto {m.unidades?.numero}</td>
                  <td>{m.telefone || '-'}</td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    <button onClick={() => iniciarEdicaoMorador(m)} className="btn btn-warning">
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete('moradores', 'id_morador', m.id_morador, 'moradores')}
                      className="btn btn-danger"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
