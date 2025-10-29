

import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';

interface ProductiveThinkingModalProps {
  onClose: () => void;
}

export const ProductiveThinkingModal: React.FC<ProductiveThinkingModalProps> = ({ onClose }) => {
  const { addFeelingLogToActivePlan, getActivePlan } = useAppContext();
  const [step, setStep] = useState(1);
  const [emotion, setEmotion] = useState('');
  const [need, setNeed] = useState('');

  const activePlan = getActivePlan();
  const actions = activePlan?.actions || [];

  const handleNext = () => setStep(s => s + 1);
  
  const handleSave = (redirectedActionId?: string) => {
    addFeelingLogToActivePlan({ emotion, need, redirectedActionId });
    onClose();
  };
  
  const restorativeActions = actions.filter(a => a.categories.includes('restorative'));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-2xl shadow-2xl p-8 w-full max-w-md m-4 transform transition-all duration-300">
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-semibold mb-2 text-text">1. Acolha</h2>
            <label htmlFor="emotion" className="text-text-light mb-4 block">Qual emoção estou sentindo agora?</label>
            <input
              id="emotion"
              type="text"
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              placeholder="Ex: Cansaço, Medo, Frustração..."
              className="w-full p-3 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
            />
            <div className="mt-6 flex justify-end">
              <button onClick={handleNext} disabled={!emotion} className="px-6 py-2 rounded-lg transition text-white font-semibold bg-accent hover:bg-opacity-90 disabled:bg-gray-300">
                Próximo
              </button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-semibold mb-2 text-text">2. Valide</h2>
            <label htmlFor="need" className="text-text-light mb-4 block">Qual necessidade real este sentimento está me mostrando?</label>
            <input
              id="need"
              type="text"
              value={need}
              onChange={(e) => setNeed(e.target.value)}
              placeholder="Ex: Preciso de descanso, Preciso de clareza..."
              className="w-full p-3 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
            />
            <div className="mt-6 flex justify-end">
              <button onClick={handleNext} disabled={!need} className="px-6 py-2 rounded-lg transition text-white font-semibold bg-accent hover:bg-opacity-90 disabled:bg-gray-300">
                Próximo
              </button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <h2 className="text-2xl font-semibold mb-2 text-text">3. Redirecione</h2>
            <p className="text-text-light mb-4">Qual é a ação mais simples e gentil que posso tomar agora para honrar essa necessidade?</p>
            <div className="space-y-2">
              {restorativeActions.length > 0 ? (
                restorativeActions.map(action => (
                   <button key={action.id} onClick={() => handleSave(action.id)} className="w-full text-left p-3 bg-white rounded-lg shadow-sm hover:bg-primary transition border border-secondary">
                      {action.name}
                  </button>
                ))
              ) : (
                <p className="text-text-light">Nenhuma ação restaurativa definida.</p>
              )}
               <button onClick={() => handleSave()} className="w-full text-left p-3 bg-white rounded-lg shadow-sm hover:bg-secondary transition border border-secondary mt-4">
                  Apenas reconhecer o sentimento por agora.
              </button>
            </div>
          </div>
        )}
        <button onClick={onClose} className="absolute top-4 right-4 text-text-light hover:text-text">&times;</button>
      </div>
    </div>
  );
};
