
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Action } from '../types';
import { CircularMenu } from './CircularMenu';
import { ProductiveThinkingModal } from './ProductiveThinkingModal';
import { ActionModal } from './ActionModal';
import CheckIcon from './icons/CheckIcon';

export const Dashboard: React.FC<{ onNavigateToSelfConcept: () => void; onNavigateToPlanSelection: () => void; }> = ({ onNavigateToSelfConcept, onNavigateToPlanSelection }) => {
  const { affirmations, getActivePlan, plans, dailyLogs } = useAppContext();
  const [selectedAction, setSelectedAction] = useState<Action | null>(null);
  const [isStuckModalOpen, setIsStuckModalOpen] = useState(false);
  
  const activePlan = getActivePlan();

  const randomAffirmation = useMemo(() => {
    if (affirmations.length === 0) return "Defina uma afirmação para começar.";
    return affirmations[Math.floor(Math.random() * affirmations.length)];
  }, [affirmations, activePlan]);

  const minimumConcluded = useMemo(() => {
    if (!plans || plans.length === 0) return false;
    const today = new Date().toISOString().split('T')[0];
    const todayLog = dailyLogs[today];
    if (!todayLog) return false;

    // Check if every plan has at least one completed action for today
    return plans.every(plan => 
        todayLog.completedPlannedActions.some(a => a.planId === plan.id) ||
        todayLog.completedOneOffActions.some(a => a.planId === plan.id)
    );
  }, [plans, dailyLogs]);

  if (!activePlan) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-text mb-4">Nenhum plano ativo.</h1>
        <button onClick={onNavigateToPlanSelection} className="px-6 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-opacity-90 transition">
          Ver meus planos
        </button>
      </div>
    )
  }

  const { goal, actions, completedActions } = activePlan;
  
  const completedActionIds = useMemo(() => {
    if (!completedActions) return [];
    return [...new Set(completedActions.map(c => c.actionId))];
  }, [completedActions]);


  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      {selectedAction && (
        <ActionModal 
          action={selectedAction} 
          onClose={() => setSelectedAction(null)} 
        />
      )}
      {isStuckModalOpen && <ProductiveThinkingModal onClose={() => setIsStuckModalOpen(false)} />}
      
      <div className="text-center mb-8">
        <p className="text-lg text-text-light">Sua meta central:</p>
        <h1 className="text-4xl font-bold text-text">{goal}</h1>
      </div>

      <div className="relative bg-white/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-secondary mb-6">
        {minimumConcluded && (
          <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            <CheckIcon className="w-4 h-4" />
            <span>Mínimo concluído!</span>
          </div>
        )}
        <p className="text-center text-text-light mb-2">"{randomAffirmation}"</p>
        <CircularMenu goal={goal} actions={actions} onSliceClick={setSelectedAction} completedActionIds={completedActionIds} />
        <div className="text-center">
          <p className="text-text-light">Escolha uma rota de ação que ressoa com sua energia hoje.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button onClick={() => setIsStuckModalOpen(true)} className="w-full sm:w-auto px-6 py-3 bg-secondary text-text font-semibold rounded-lg hover:bg-opacity-80 transition">
          Estou travado(a)?
        </button>
        <button onClick={onNavigateToSelfConcept} className="w-full sm:w-auto px-6 py-3 bg-white border border-secondary text-text font-semibold rounded-lg hover:bg-gray-50 transition">
          Minhas Afirmações
        </button>
         <button onClick={onNavigateToPlanSelection} className="w-full sm:w-auto px-6 py-3 bg-accent/80 text-white font-semibold rounded-lg hover:bg-accent transition">
          Meus Planos
        </button>
      </div>
    </div>
  );
};