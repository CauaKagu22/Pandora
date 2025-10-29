
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Action, ActionCategory, Plan } from '../types';
import { generateGoalSuggestions, generateActionBrainstorm } from '../utils/gemini';

const categoryMap: Record<ActionCategory, { name: string; color: string; bgColor: string; }> = {
  income: { name: 'Geradora de Renda', color: 'border-blue-300', bgColor: 'bg-blue-50' },
  creative: { name: 'Criativa', color: 'border-purple-300', bgColor: 'bg-purple-50' },
  restorative: { name: 'Restaurativa', color: 'border-green-300', bgColor: 'bg-green-50' },
};

interface OnboardingProps {
    planToEdit?: Plan | null;
    onFinish: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ planToEdit, onFinish }) => {
  const { addPlan, updatePlan, plans } = useAppContext();
  const [step, setStep] = useState(1);
  const [localGoal, setLocalGoal] = useState('');
  const [checks, setChecks] = useState({ attainable: false, realNeed: false, aligned: false });
  const [brainstormList, setBrainstormList] = useState<{ id: string; name: string }[]>([]);
  const [newActionName, setNewActionName] = useState('');
  const [filteredActions, setFilteredActions] = useState<Omit<Action, 'size'>[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [goalSuggestions, setGoalSuggestions] = useState<string[]>([]);
  
  const isEditing = !!planToEdit;

  useEffect(() => {
    if (isEditing) {
        setLocalGoal(planToEdit.goal);
        setFilteredActions(planToEdit.actions.map(({size, ...rest}) => rest));
        setChecks({ attainable: true, realNeed: true, aligned: true });
    }
  }, [planToEdit, isEditing]);

  const handleNextStep = () => setStep(s => s + 1);
  const handlePrevStep = () => setStep(s => s - 1);

  const canProceedStep1 = useMemo(() => {
    return localGoal.trim() !== '' && checks.attainable && checks.realNeed && checks.aligned;
  }, [localGoal, checks]);
  
  const handleFinishOnboarding = () => {
    if (isEditing) {
        updatePlan(planToEdit.id, { goal: localGoal, actions: filteredActions });
    } else {
        addPlan(localGoal, filteredActions);
    }
    onFinish();
  }
  
  const handleGenerateGoalSuggestions = async () => {
    if (!localGoal.trim()) return;
    setIsAiLoading(true);
    setGoalSuggestions([]);
    const suggestions = await generateGoalSuggestions(localGoal);
    setGoalSuggestions(suggestions);
    setIsAiLoading(false);
  }

  const handleGenerateActionBrainstorm = async () => {
    if (!localGoal.trim()) return;
    setIsAiLoading(true);
    const actions = await generateActionBrainstorm(localGoal);
    setBrainstormList(prev => [...prev, ...actions]);
    setIsAiLoading(false);
  }

  const addActionToBrainstorm = () => {
    if (newActionName.trim()) {
      setBrainstormList([...brainstormList, { id: `bs-${Date.now()}`, name: newActionName.trim() }]);
      setNewActionName('');
    }
  };
  
  const assignCategory = (itemId: string, category: ActionCategory) => {
    const item = brainstormList.find(i => i.id === itemId) || filteredActions.find(a => a.id === itemId);
    if(!item) return;

    setBrainstormList(prev => prev.filter(i => i.id !== itemId));

    const existingActionIndex = filteredActions.findIndex(a => a.id === item.id);

    if (existingActionIndex > -1) {
      const existingAction = filteredActions[existingActionIndex];
      if (!existingAction.categories.includes(category)) {
        const updatedAction = { ...existingAction, categories: [...existingAction.categories, category] };
        setFilteredActions(prev => prev.map(a => a.id === item.id ? updatedAction : a));
      }
    } else {
      setFilteredActions([...filteredActions, { id: item.id, name: item.name, categories: [category], enthusiasm: 50 }]);
    }
  };

  const removeActionCategory = (actionId: string, categoryToRemove: ActionCategory) => {
    const action = filteredActions.find(a => a.id === actionId);
    if (!action) return;

    const updatedCategories = action.categories.filter(c => c !== categoryToRemove);

    if (updatedCategories.length === 0) {
        setFilteredActions(prev => prev.filter(a => a.id !== actionId));
        setBrainstormList(prev => [...prev, { id: action.id, name: action.name }]);
    } else {
        setFilteredActions(prev => prev.map(a => 
            a.id === actionId ? { ...a, categories: updatedCategories } : a
        ));
    }
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, itemId: string) => {
    e.dataTransfer.setData('text/plain', itemId);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, category: ActionCategory) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain');
    if (itemId) {
      assignCategory(itemId, category);
    }
  };

  const updateActionEnthusiasm = (id: string, enthusiasm: number) => {
    setFilteredActions(filteredActions.map(a => a.id === id ? {...a, enthusiasm} : a));
  };
  
  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="w-full max-w-lg mx-auto text-center">
            <h2 className="text-2xl font-semibold text-text mb-2">Passo 1: Defina sua Meta Central</h2>
            <p className="text-text-light mb-6">Escolha uma meta sustentável que ressoa com você agora.</p>
            <textarea
              className="w-full p-4 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
              rows={3}
              placeholder="Ex: Monetizar meu canal no YouTube..."
              value={localGoal}
              onChange={(e) => setLocalGoal(e.target.value)}
            />
            <button onClick={handleGenerateGoalSuggestions} disabled={isAiLoading || !localGoal.trim()} className="mt-2 px-4 py-2 bg-purple-100 text-purple-800 font-semibold rounded-lg hover:bg-purple-200 transition disabled:bg-gray-200 disabled:text-gray-500">
                {isAiLoading ? 'Refinando...' : '✨ Refinar com IA'}
            </button>
            {goalSuggestions.length > 0 && (
                <div className="text-left mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <h4 className="font-semibold text-purple-900 mb-2">Sugestões da IA:</h4>
                    {goalSuggestions.map((s, i) => (
                        <button key={i} onClick={() => setLocalGoal(s)} className="block w-full text-left p-2 hover:bg-purple-100 rounded">"{s}"</button>
                    ))}
                </div>
            )}
            <div className="text-left mt-6 space-y-3">
              {[
                { key: 'attainable', label: 'Esta meta é atingível com meu contexto, recursos e energia atuais.' },
                { key: 'realNeed', label: 'Esta meta atende a uma necessidade real minha.' },
                { key: 'aligned', label: 'Esta meta está alinhada com meu direcionamento de longo prazo.' },
              ].map(item => (
                <label key={item.key} className="flex items-center space-x-3 cursor-pointer text-text">
                  <input
                    type="checkbox"
                    checked={checks[item.key as keyof typeof checks]}
                    onChange={() => setChecks(c => ({ ...c, [item.key]: !c[item.key as keyof typeof checks] }))}
                    className="h-5 w-5 rounded border-secondary text-accent focus:ring-accent"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="w-full max-w-4xl mx-auto">
            <div className="text-center">
                <h2 className="text-2xl font-semibold text-text mb-2">Passo 2: Liste Suas Rotas de Ação</h2>
                <p className="text-text-light mb-6">Faça um brainstorm de atividades e arraste-as para as categorias.</p>
            </div>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newActionName}
                onChange={(e) => setNewActionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addActionToBrainstorm()}
                placeholder="Ex: Gravar vídeos"
                className="flex-grow p-3 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
              />
              <button onClick={addActionToBrainstorm} className="px-6 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-opacity-90 transition">Adicionar</button>
            </div>
             <div className="text-center mb-4">
                <button onClick={handleGenerateActionBrainstorm} disabled={isAiLoading} className="px-4 py-2 bg-purple-100 text-purple-800 font-semibold rounded-lg hover:bg-purple-200 transition disabled:bg-gray-200 disabled:text-gray-500">
                    {isAiLoading ? 'Gerando ideias...' : '💡 Gerar ideias com IA'}
                </button>
             </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left">
              <div className="bg-white p-4 rounded-lg border border-secondary min-h-[200px]">
                <h4 className="font-semibold mb-2">Suas Ideias</h4>
                <div className="space-y-2">
                  {brainstormList.map(item => (
                    <div 
                      key={item.id} 
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      className="p-2 bg-gray-100 rounded shadow-sm cursor-grab active:cursor-grabbing"
                    >
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
              {Object.entries(categoryMap).map(([key, value]) => (
                <div 
                  key={key} 
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, key as ActionCategory)}
                  className={`${value.bgColor} ${value.color} p-4 rounded-lg border-2 border-dashed min-h-[200px]`}
                >
                  <h4 className="font-semibold mb-2">{value.name}</h4>
                  <div className="space-y-2">
                    {filteredActions.filter(a => a.categories.includes(key as ActionCategory)).map(action => (
                      <div key={action.id} draggable onDragStart={(e) => handleDragStart(e, action.id)} className="group relative p-2 bg-white/80 rounded shadow-sm cursor-grab active:cursor-grabbing">
                        {action.name}
                        <button 
                            onClick={() => removeActionCategory(action.id, key as ActionCategory)}
                            className="absolute top-1 right-1 w-5 h-5 bg-red-200 text-red-700 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold"
                            aria-label={`Remover categoria ${categoryMap[key as ActionCategory].name}`}
                        >
                            &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 3:
        return (
           <div className="w-full max-w-lg mx-auto text-center">
            <h2 className="text-2xl font-semibold text-text mb-2">Passo 3: Filtro do Entusiasmo</h2>
            <p className="text-text-light mb-6">Alinhe suas ações com sua energia. Como você se sente sobre cada uma?</p>
            <div className="space-y-4">
              {filteredActions.map(action => (
                <div key={action.id} className="bg-white p-4 rounded-lg border border-secondary">
                  <label htmlFor={`enthusiasm-${action.id}`} className="block text-lg font-medium text-left">{action.name}</label>
                  <div className="flex flex-wrap gap-1 text-xs text-left mb-2">
                    {action.categories.map(cat => (
                      <span key={cat} className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full">{categoryMap[cat].name}</span>
                    ))}
                  </div>
                  <input
                    id={`enthusiasm-${action.id}`}
                    type="range"
                    min="10"
                    max="100"
                    value={action.enthusiasm}
                    onChange={(e) => updateActionEnthusiasm(action.id, parseInt(e.target.value))}
                    className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                  <div className="flex justify-between text-xs text-text-light mt-1">
                    <span>Baixo Entusiasmo</span>
                    <span>Alto Entusiasmo</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      case 4:
         return (
           <div className="w-full max-w-lg mx-auto text-center flex flex-col items-center justify-center h-full">
            <h2 className="text-3xl font-bold text-accent mb-4">{isEditing ? "Seu Círculo foi Atualizado!" : "Seu Círculo está Pronto!"}</h2>
            <p className="text-xl text-text-light mb-8">Lembre-se da regra de ouro: "Pratique, no mínimo, uma atividade por dia, no seu ritmo."</p>
            <p className="text-text">Você está pronto para continuar uma jornada mais gentil e alinhada com você mesmo.</p>
          </div>
         )
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 transition-all duration-500">
      <div className="bg-white/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg w-full max-w-5xl border border-secondary">
        <div className="min-h-[500px] flex items-center justify-center">
            {renderStep()}
        </div>
        <div className="flex justify-between items-center mt-8">
           <button
            onClick={step > 1 ? handlePrevStep : onFinish}
            className={`px-6 py-2 rounded-lg transition ${
              !isEditing && step === 1 && plans.length === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 hover:bg-gray-300 text-text'
            }`}
            disabled={!isEditing && step === 1 && plans.length === 0}
          >
            {step > 1 ? 'Voltar' : (isEditing ? 'Cancelar' : 'Meus Planos')}
          </button>
          <div className="flex items-center gap-2">
            {[1,2,3,4].map(i => (
                <div key={i} className={`w-3 h-3 rounded-full transition ${step >= i ? 'bg-accent' : 'bg-secondary'}`}></div>
            ))}
          </div>
          {step < 4 ? (
            <button
              onClick={handleNextStep}
              className={`px-6 py-2 rounded-lg transition text-white font-semibold ${
                (step === 1 && !canProceedStep1) || (step === 2 && filteredActions.length === 0)
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-accent hover:bg-opacity-90'
              }`}
              disabled={(step === 1 && !canProceedStep1) || (step === 2 && filteredActions.length === 0)}
            >
              Continuar
            </button>
          ) : (
             <button
              onClick={handleFinishOnboarding}
              className="px-6 py-2 rounded-lg transition text-white font-semibold bg-green-500 hover:bg-green-600"
            >
              {isEditing ? "Salvar Alterações" : "Colocar o Círculo para Girar"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};