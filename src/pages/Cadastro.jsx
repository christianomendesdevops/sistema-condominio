import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleCadastro(e) {
    e.preventDefault();
    setErro('');
    setLoading(true);

    // 1. Cria o usuário no Supabase Auth
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      setErro(authError.message);
      setLoading(false);
      return;
    }

    // 2. Insere na tabela 'perfis' como 'usuario'
    if (data.user) {
      const { error: perfilError } = await supabase.from('perfis').insert([
        {
          user_id: data.user.id,
          nome,
          perfil: 'usuario',
        },
      ]);

      if (perfilError) {
        setErro('Conta criada, mas erro ao salvar perfil: ' + perfilError.message);
        setLoading(false);
        return;
      }
    }

    navigate('/');
  }

  return (
    <div className="container">
      <div className="card auth-box">
        <h2 style={{ marginBottom: '1rem' }}>Criar Conta</h2>

        {erro && <div className="alert alert-error">{erro}</div>}

        <form onSubmit={handleCadastro}>
          <div className="form-group">
            <label>Nome Completo</label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Christiano Mendes"
            />
          </div>

          <div className="form-group">
            <label>E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
            />
          </div>

          <div className="form-group">
            <label>Senha (mínimo 6 caracteres)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
          Já tem conta? <Link to="/login">Faça login</Link>
        </p>
      </div>
    </div>
  );
}
