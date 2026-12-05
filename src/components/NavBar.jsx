import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Navbar() {
  const { perfil, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <strong style={{ fontSize: '1.15rem' }}>🏢 Condomínio App</strong>
        <div>
          <Link to="/">Ocorrências</Link>
          {isAdmin && <Link to="/gerenciar">Gerenciar Condomínio</Link>}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '0.9rem' }}>
          Olá, <strong>{perfil?.nome}</strong>{' '}
          <span className="badge badge-admin">{perfil?.perfil}</span>
        </span>
        <button onClick={handleLogout} className="btn btn-outline">
          Sair
        </button>
      </div>
    </nav>
  );
}
