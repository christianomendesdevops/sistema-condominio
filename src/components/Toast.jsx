import { useEffect } from 'react';

export function Toast({ mensagem, tipo = 'success', onClose }) {
  useEffect(() => {
    if (!mensagem) return;

    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [mensagem, onClose]);

  if (!mensagem) return null;

  return (
    <div className={`toast ${tipo === 'error' ? 'toast-error' : 'toast-success'}`}>
      {mensagem}
    </div>
  );
}
