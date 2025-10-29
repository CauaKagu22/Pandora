
import React, { useState, useEffect } from 'react';
import { Action } from '../types';
import { useAppContext } from '../hooks/useAppContext';

interface ActionModalProps {
  action: Action;
  onClose: () => void;
}

export const ActionModal: React.FC<ActionModalProps> = ({ action, onClose }) => {
  const { updateActionInActivePlan } = useAppContext();
  const [notes, setNotes] = useState(action.notes || '');
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setNotes(action.notes || '');
  }, [action]);

  const handleSaveNotes = () => {
    updateActionInActivePlan(action.id, { notes });
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40">
      <div className="bg-background rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md m-4">
        <h2 className="text-2xl font-bold text-text mb-2">{action.name}</h2>
        <p className="text-text-light mb-6">
          Adicione ou revise suas anotações para esta rota de ação.
        </p>

        <div className="mb-6">
          <label htmlFor="notes" className="block text-sm font-medium text-text-light mb-1">Anotações</label>
          <textarea
            id="notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Adicione detalhes, aprendizados ou próximos passos aqui..."
            className="w-full p-3 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
          />
           <button 
            onClick={handleSaveNotes} 
            className="w-full mt-2 px-4 py-2 bg-primary text-text font-semibold rounded-lg hover:bg-opacity-80 transition text-sm relative"
          >
             {showSaved ? 'Salvo!' : 'Salvar Anotação'}
          </button>
        </div>

        <button onClick={onClose} className="w-full mt-3 text-text-light hover:text-text">Fechar</button>
      </div>
    </div>
  );
};