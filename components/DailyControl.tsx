import React, { useState, useMemo, useCallback } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Plan, Action, DailyLog, CompletedPlannedAction, CompletedOneOffAction } from '../types';
import CheckIcon from './icons/CheckIcon';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';
import PencilIcon from './icons/PencilIcon';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getActionColor } from '../utils/colorUtils';
import CycleIcon from './icons/CycleIcon';
import { SettingsModal } from './Settings';
import SettingsIcon from './icons/SettingsIcon';


interface DailyControlProps {
    onSelectPlan: (planId: string) => void;
    onAddNewPlan: () => void;
    onEditPlan: (plan: Plan) => void;
    onStartReview: () => void;
}

export const DailyControl: React.FC<DailyControlProps> = ({ onSelectPlan, onAddNewPlan, onEditPlan, onStartReview }) => {
  const { plans, dailyLogs, updateDailyLog, deletePlan, isReviewDue } = useAppContext();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isActionPickerOpen, setIsActionPickerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [isAddingOneOff, setIsAddingOneOff] = useState(false);
  const [oneOffActionName, setOneOffActionName] = useState('');
  const [oneOffActionPlanId, setOneOffActionPlanId] = useState<string>(plans[0]?.id || '');

  const reviewStatus = isReviewDue();

  const dailyLog = useMemo<DailyLog>(() => {
    return dailyLogs[selectedDate] || { completedPlannedActions: [], completedOneOffActions: [], dailyNotes: '' };
  }, [dailyLogs, selectedDate]);

  const goalsStatus = useMemo(() => {
    return plans.map(plan => {
      const isCompleted = 
        dailyLog.completedPlannedActions.some(a => a.planId === plan.id) ||
        dailyLog.completedOneOffActions.some(a => a.planId === plan.id);
      return { goal: plan.goal, id: plan.id, isCompleted };
    });
  }, [plans, dailyLog]);
  
  const handleUpdate = useCallback((updatedLog: DailyLog) => {
    updateDailyLog(selectedDate, updatedLog);
  }, [selectedDate, updateDailyLog]);

  const findAction = (actionId: string): Action | undefined => {
    for (const plan of plans) {
        const action = plan.actions.find(a => a.id === actionId);
        if (action) return action;
    }
    return undefined;
  };

  const handleDragStart = (e: React.DragEvent, planId: string, actionId: string) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ planId, actionId }));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
        const { planId, actionId } = JSON.parse(e.dataTransfer.getData('application/json'));
        if (!planId || !actionId) return;

        const isAlreadyCompleted = dailyLog.completedPlannedActions.some(a => a.actionId === actionId);
        if (!isAlreadyCompleted) {
            const newCompletedAction: CompletedPlannedAction = { planId, actionId, comment: '' };
            const updatedActions = [...dailyLog.completedPlannedActions, newCompletedAction];
            handleUpdate({ ...dailyLog, completedPlannedActions: updatedActions });
        }
    } catch (error) {
        console.error("Failed to handle drop", error);
    }
  };

  const handleRemovePlannedAction = (actionId: string) => {
    const updatedActions = dailyLog.completedPlannedActions.filter(a => a.actionId !== actionId);
    handleUpdate({ ...dailyLog, completedPlannedActions: updatedActions });
  };
  
  const handleActionCommentChange = (actionId: string, comment: string) => {
    const updatedActions = dailyLog.completedPlannedActions.map(a => 
      a.actionId === actionId ? { ...a, comment } : a
    );
    handleUpdate({ ...dailyLog, completedPlannedActions: updatedActions });
  };
  
  const handleSaveOneOffAction = () => {
      if (!oneOffActionName.trim() || !oneOffActionPlanId) return;
      const newAction: CompletedOneOffAction = {
          id: `oneoff-${Date.now()}`,
          planId: oneOffActionPlanId,
          name: oneOffActionName.trim(),
          comment: '',
      };
      handleUpdate({ ...dailyLog, completedOneOffActions: [...dailyLog.completedOneOffActions, newAction]});
      setOneOffActionName('');
      setIsAddingOneOff(false);
  };

  const handleRemoveOneOffAction = (id: string) => {
      const updatedActions = dailyLog.completedOneOffActions.filter(a => a.id !== id);
      handleUpdate({...dailyLog, completedOneOffActions: updatedActions});
  };

  const handleOneOffCommentChange = (id: string, comment: string) => {
      const updatedActions = dailyLog.completedOneOffActions.map(a => a.id === id ? {...a, comment} : a);
      handleUpdate({...dailyLog, completedOneOffActions: updatedActions});
  }

  const handleNotesChange = (notes: string) => {
    handleUpdate({ ...dailyLog, dailyNotes: notes });
  };
  
  const handleDelete = (e: React.MouseEvent, planId: string) => {
    e.stopPropagation();
    if (true) {
        deletePlan(planId);
    }
  };

  const handleEdit = (e: React.MouseEvent, plan: Plan) => {
      e.stopPropagation();
      onEditPlan(plan);
  };

  return (
    <div>
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

        {reviewStatus.due && (
            <div className="mb-6 p-4 bg-accent/20 border border-accent rounded-lg text-center">
                <h2 className="text-xl font-semibold text-text">Seu ciclo terminou!</h2>
                <p className="text-text-light mb-4">Você completou {reviewStatus.logsCount} dias. É hora de fazer uma pausa e revisar seu progresso.</p>
                <button 
                    onClick={onStartReview}
                    className="inline-flex items-center gap-2 px-6 py-2 bg-accent text-white font-semibold rounded-lg hover:bg-opacity-90 transition">
                    <CycleIcon className="w-5 h-5" />
                    Iniciar Revisão
                </button>
            </div>
        )}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div>
                 <h1 className="text-3xl font-bold text-text">Controle Diário</h1>
                 <p className="text-text-light">Registre suas ações e reflexões do dia.</p>
            </div>
            <div className="flex items-center gap-2">
                 <input 
                    type="date"
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="p-2 border border-secondary rounded-lg bg-white"
                />
                <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="flex items-center gap-2 p-2 border border-secondary rounded-lg bg-white hover:bg-primary/50 transition"
                    aria-label="Abrir configurações"
                >
                    <SettingsIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Configurações</span>
                </button>
            </div>
        </div>

        <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3 text-text">Meus Planos</h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map(plan => {
                    const isCompletedToday = goalsStatus.find(s => s.id === plan.id)?.isCompleted;
                    return (
                        <div 
                            key={plan.id} 
                            onClick={() => onSelectPlan(plan.id)}
                            className={`relative bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border-2 cursor-pointer hover:shadow-xl hover:border-accent transition-all duration-300 transform hover:-translate-y-1 flex flex-col items-center justify-center text-center group ${isCompletedToday ? 'border-green-400' : 'border-secondary'}`}
                        >
                            {isCompletedToday && (
                                <div className="absolute top-3 left-3 flex items-center gap-1 text-green-700 bg-green-100 px-2 py-0.5 rounded-full text-xs font-semibold">
                                     <CheckIcon className="w-4 h-4"/> Mínimo Concluído
                                </div>
                            )}

                            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={(e) => handleEdit(e, plan)} className="p-2 bg-gray-200 rounded-full hover:bg-gray-300">
                                    <PencilIcon className="w-4 h-4 text-text"/>
                                </button>
                                <button onClick={(e) => handleDelete(e, plan.id)} className="p-2 bg-red-100 rounded-full hover:bg-red-200">
                                    <TrashIcon className="w-4 h-4 text-red-600"/>
                                </button>
                            </div>

                            <div style={{ width: 100, height: 100 }} className="mb-4">
                                <ResponsiveContainer>
                                    <PieChart>
                                    <Pie
                                        data={plan.actions as any}
                                        innerRadius="60%"
                                        outerRadius="100%"
                                        fill="#8884d8"
                                        paddingAngle={5}
                                        dataKey="size"
                                        isAnimationActive={false}
                                    >
                                        {plan.actions.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={getActionColor(entry, plan.completedActions.some(c => c.actionId === entry.id))} />
                                        ))}
                                    </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <h2 className="text-xl font-semibold text-text break-words">{plan.goal}</h2>
                        </div>
                    );
                })}
                
                <div 
                    onClick={onAddNewPlan}
                    className="bg-transparent border-2 border-dashed border-secondary p-6 rounded-2xl cursor-pointer hover:border-accent hover:bg-white/50 transition-all duration-300 flex flex-col items-center justify-center text-center text-text-light hover:text-text"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <h2 className="text-xl font-semibold">Criar Novo Plano</h2>
                </div>
            </div>
        </section>

        <section className="mb-8">
            <div className="flex justify-between items-center mb-3">
                <h2 className="text-xl font-semibold text-text">Ações Planejadas Concluídas</h2>
                <button onClick={() => setIsActionPickerOpen(prev => !prev)} className="flex items-center gap-1 px-3 py-1.5 bg-accent/10 text-accent font-semibold rounded-lg hover:bg-accent/20 transition text-sm">
                    <PlusIcon className="w-4 h-4" />
                    {isActionPickerOpen ? 'Fechar' : 'Adicionar'}
                </button>
            </div>
            <div className="flex flex-col md:flex-row gap-6">
                 <div className="flex-grow bg-white p-4 rounded-lg border border-secondary min-h-[200px] space-y-1">
                    {dailyLog.completedPlannedActions.map((completed, index) => {
                        const action = findAction(completed.actionId);
                        return (
                            <div key={completed.actionId} className="group relative flex items-start gap-3 py-2 border-b border-gray-200">
                                <span className="pt-1 font-mono text-sm text-text-light">{index + 1}.</span>
                                <div className="flex-grow">
                                    <p className="font-medium text-text leading-tight">{action?.name || 'Ação não encontrada'}</p>
                                    <input
                                        type="text"
                                        placeholder="Adicionar comentário..."
                                        value={completed.comment || ''}
                                        onChange={(e) => handleActionCommentChange(completed.actionId, e.target.value)}
                                        className="w-full text-sm bg-transparent focus:ring-0 focus:outline-none border-0 p-0 mt-1 placeholder-text-light/70"
                                    />
                                </div>
                                <button 
                                    onClick={() => handleRemovePlannedAction(completed.actionId)}
                                    className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                    aria-label="Remover ação"
                                >
                                    <TrashIcon className="w-4 h-4"/>
                                </button>
                            </div>
                        );
                    })}

                    {Array.from({ length: Math.max(1, 4 - dailyLog.completedPlannedActions.length) }).map((_, index) => {
                        const lineIndex = dailyLog.completedPlannedActions.length + index + 1;
                        return (
                            <div
                                key={`empty-${index}`}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                                className="flex items-center gap-3 py-2 border-b-2 border-dashed border-gray-300 h-[60px] transition rounded-md hover:bg-primary/30"
                            >
                                <span className="font-mono text-sm text-text-light">{lineIndex}.</span>
                                <span className="pointer-events-none text-text-light">Arraste uma ação aqui</span>
                            </div>
                        );
                    })}
                </div>

                {isActionPickerOpen && (
                    <div className="w-full md:w-1/3 bg-white p-4 rounded-lg border border-secondary max-h-[300px] overflow-y-auto transition-all duration-300">
                        <h3 className="font-semibold text-text mb-3">Minhas Ações</h3>
                        <div className="space-y-4">
                            {plans.map(plan => (
                                <div key={plan.id}>
                                    <h4 className="font-medium text-text-light text-sm mb-2 break-words">{plan.goal}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {plan.actions
                                            .filter(action => !dailyLog.completedPlannedActions.some(ca => ca.actionId === action.id))
                                            .map(action => (
                                                <div
                                                    key={action.id}
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, plan.id, action.id)}
                                                    className="px-2 py-1 bg-secondary/70 text-text rounded-md text-sm cursor-grab active:cursor-grabbing hover:bg-secondary"
                                                >
                                                    {action.name}
                                                </div>
                                            ))
                                        }
                                        {plan.actions.filter(action => !dailyLog.completedPlannedActions.some(ca => ca.actionId === action.id)).length === 0 && (
                                            <p className="text-xs text-text-light italic">Todas as ações concluídas.</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>

        <section className="mb-8">
            <h2 className="text-xl font-semibold mb-3 text-text">Ações Pontuais</h2>
            <div className="bg-white p-4 rounded-lg border border-secondary space-y-1">
                 {dailyLog.completedOneOffActions.map((action, index) => (
                    <div key={action.id} className="group relative flex items-start gap-3 py-2 border-b border-gray-200">
                        <span className="pt-1 font-mono text-sm text-text-light">{index + 1}.</span>
                        <div className="flex-grow">
                            <p className="font-medium text-text leading-tight">{action.name}</p>
                            <input
                                type="text"
                                placeholder="Adicionar comentário..."
                                value={action.comment || ''}
                                onChange={(e) => handleOneOffCommentChange(action.id, e.target.value)}
                                className="w-full text-sm bg-transparent focus:ring-0 focus:outline-none border-0 p-0 mt-1 placeholder-text-light/70"
                            />
                        </div>
                        <button 
                            onClick={() => handleRemoveOneOffAction(action.id)}
                            className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Remover ação"
                        >
                            <TrashIcon className="w-4 h-4"/>
                        </button>
                    </div>
                ))}

                {isAddingOneOff && (
                     <div className="flex items-center gap-3 py-2 border-b-2 border-dashed border-gray-300 h-[60px]">
                        <span className="font-mono text-sm text-text-light">{dailyLog.completedOneOffActions.length + 1}.</span>
                        <div className="flex-grow flex items-center gap-2">
                            <input type="text" value={oneOffActionName} onChange={e => setOneOffActionName(e.target.value)} placeholder="Nome da ação..." className="flex-grow p-1 border-b border-secondary bg-transparent focus:ring-0 focus:border-accent"/>
                            <select value={oneOffActionPlanId} onChange={e => setOneOffActionPlanId(e.target.value)} className="p-1 border-b border-secondary rounded-lg bg-transparent text-sm text-text-light">
                                {plans.map(p => <option key={p.id} value={p.id}>{p.goal}</option>)}
                            </select>
                        </div>
                        <button onClick={handleSaveOneOffAction} className="px-3 py-1 bg-accent text-white rounded-lg hover:bg-opacity-90 text-sm">Salvar</button>
                        <button onClick={() => setIsAddingOneOff(false)} className="px-3 py-1 bg-gray-200 text-text rounded-lg hover:bg-gray-300 text-sm">Cancelar</button>
                    </div>
                )}
                
                {!isAddingOneOff && (
                    <button onClick={() => setIsAddingOneOff(true)} className="flex items-center gap-2 text-text-light hover:text-text p-2 transition w-full justify-start">
                        <PlusIcon className="w-5 h-5"/>
                        <span>Adicionar Ação Pontual</span>
                    </button>
                )}

            </div>
        </section>

        <section>
            <h2 className="text-xl font-semibold mb-3 text-text">Diário do Dia</h2>
            <textarea
                rows={5}
                placeholder="Como você se sentiu hoje em relação às suas metas e ações?"
                value={dailyLog.dailyNotes}
                onChange={e => handleNotesChange(e.target.value)}
                className="w-full p-3 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
            />
        </section>

    </div>
  );
};