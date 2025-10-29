
import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { generateAffirmations } from '../utils/gemini';

interface SelfConceptProps {
  onBack: () => void;
}

export const SelfConcept: React.FC<SelfConceptProps> = ({ onBack }) => {
  const { affirmations, addAffirmation, removeAffirmation, addMultipleAffirmations } = useAppContext();
  const [newAffirmation, setNewAffirmation] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleAdd = () => {
    if (newAffirmation.trim()) {
      addAffirmation(newAffirmation.trim());
      setNewAffirmation('');
    }
  };

  const handleGenerateWithAI = async () => {
    setIsAiLoading(true);
    const generated = await generateAffirmations();
    if (generated.length > 0) {
        addMultipleAffirmations(generated);
    }
    setIsAiLoading(false);
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-text">Autoconceito e Afirmações</h1>
          <p className="text-text-light">Defina e revise suas afirmações produtivas.</p>
        </div>
        <button onClick={onBack} className="px-4 py-2 bg-gray-200 text-text rounded-lg hover:bg-gray-300 transition">Voltar</button>
      </div>

      <div className="bg-white/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-secondary">
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newAffirmation}
            onChange={(e) => setNewAffirmation(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="Escreva uma nova afirmação..."
            className="flex-grow p-3 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
          />
          <button onClick={handleAdd} className="px-6 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-opacity-90 transition">Adicionar</button>
        </div>

        <div className="text-center my-4">
             <button onClick={handleGenerateWithAI} disabled={isAiLoading} className="px-4 py-2 bg-purple-100 text-purple-800 font-semibold rounded-lg hover:bg-purple-200 transition disabled:bg-gray-200 disabled:text-gray-500">
                {isAiLoading ? 'Gerando...' : '✨ Gerar com IA'}
            </button>
        </div>

        <ul className="space-y-3 mt-6 max-h-96 overflow-y-auto pr-2">
          {affirmations.map((affirmation, index) => (
            <li key={index} className="flex justify-between items-center p-4 bg-white rounded-lg border border-secondary">
              <p className="text-text">{affirmation}</p>
              <button onClick={() => removeAffirmation(index)} className="text-red-400 hover:text-red-600 font-bold transition">
                &times;
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
