

import React, { createContext, useState, useCallback, ReactNode, useEffect, useMemo } from 'react';
import { AppContextType, Action, FeelingLog, Plan, DailyLog, Settings, Review } from '../types';

export const AppContext = createContext<AppContextType | null>(null);

const LOCAL_STORAGE_KEY = 'circular-digital-app-data';
const GEMINI_API_KEY = 'gemini-api-key';

const getInitialTemplatePlan = (): Plan => ({
  id: 'plan-template-1',
  goal: 'Exemplo de Círculo',
  actions: [
    { id: 'action-template-1', name: 'Escrever por 15 minutos', categories: ['creative'], enthusiasm: 80, size: 80 },
    { id: 'action-template-2', name: 'Revisar e-mails importantes', categories: ['income'], enthusiasm: 60, size: 60 },
    { id: 'action-template-3', name: 'Caminhar ao ar livre', categories: ['restorative'], enthusiasm: 90, size: 90 },
    { id: 'action-template-4', name: 'Planejar próximo projeto', categories: ['creative', 'income'], enthusiasm: 70, size: 70 },
  ],
  completedActions: [],
  feelingHistory: [],
});

const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [affirmations, setAffirmations] = useState<string[]>(['Eu celebro o progresso, não a perfeição.']);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog>>({});
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<Settings>({ reviewCycle: 7 });
  const [apiKey, setApiKeyInternal] = useState<string | null>(null);

  useEffect(() => {
    const requestPersistentStorage = async () => {
      if (navigator.storage && navigator.storage.persist) {
        const isPersisted = await navigator.storage.persisted();
        if (!isPersisted) {
          const result = await navigator.storage.persist();
          if (result) {
            console.log('Armazenamento persistente ativado com sucesso.');
          } else {
            console.warn('Não foi possível ativar o armazenamento persistente. Os dados podem ser limpos pelo navegador.');
          }
        }
      }
    };
    requestPersistentStorage();
  }, []);

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedData) {
        const { plans: savedPlans, affirmations: savedAffirmations, dailyLogs: savedDailyLogs, reviews: savedReviews, settings: savedSettings } = JSON.parse(savedData);
        if (savedPlans) {
            const migratedPlans = savedPlans.map((plan: any) => {
                if (plan.completedActionIds && !plan.completedActions) {
                    return { ...plan, completedActions: [] };
                }
                return plan;
            });
            setPlans(migratedPlans);
        }
        if (savedAffirmations && savedAffirmations.length > 0) setAffirmations(savedAffirmations);
        if (savedDailyLogs) setDailyLogs(savedDailyLogs);
        if (savedReviews) setReviews(savedReviews);
        if (savedSettings) setSettings(savedSettings);

      } else {
        setPlans([getInitialTemplatePlan()]);
      }
      
      const savedKey = localStorage.getItem(GEMINI_API_KEY);
      if (savedKey) {
        setApiKeyInternal(savedKey);
      }
    } catch (error) {
      console.error("Falha ao carregar dados do localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      const dataToSave = JSON.stringify({ plans, affirmations, dailyLogs, reviews, settings });
      localStorage.setItem(LOCAL_STORAGE_KEY, dataToSave);
    } catch (error) {
      console.error("Falha ao salvar dados no localStorage", error);
    }
  }, [plans, affirmations, dailyLogs, reviews, settings]);

  const setApiKey = useCallback((key: string) => {
    setApiKeyInternal(key);
    localStorage.setItem(GEMINI_API_KEY, key);
    alert('Chave da API salva com sucesso!');
  }, []);

  const addPlan = useCallback((goal: string, actions: Omit<Action, 'size'>[]) => {
    const newPlan: Plan = {
      id: `plan-${Date.now()}`,
      goal,
      actions: actions.map(a => ({ ...a, size: a.enthusiasm })),
      completedActions: [],
      feelingHistory: [],
    };
    setPlans(prev => [...prev, newPlan]);
    setActivePlanId(newPlan.id);
    setIsCreatingPlan(false);
  }, []);
  
  const updatePlan = useCallback((planId: string, updates: { goal: string; actions: Omit<Action, 'size'>[] }) => {
    setPlans(prevPlans => prevPlans.map(plan => {
      if (plan.id === planId) {
        return {
          ...plan,
          goal: updates.goal,
          actions: updates.actions.map(a => ({ ...a, size: a.enthusiasm })),
        };
      }
      return plan;
    }));
  }, []);

  const deletePlan = useCallback((planId: string) => {
    setPlans(prevPlans => prevPlans.filter(p => p.id !== planId));
    setActivePlanId(currentActiveId => {
      if (currentActiveId === planId) {
        return null;
      }
      return currentActiveId;
    });
  }, []);

  const getActivePlan = useCallback(() => {
    return plans.find(p => p.id === activePlanId);
  }, [plans, activePlanId]);
  
  const startNewPlan = useCallback(() => {
    setIsCreatingPlan(true);
    setActivePlanId(null); 
  }, []);

  const cancelNewPlan = useCallback(() => {
    setIsCreatingPlan(false);
  }, []);

  const addAffirmation = useCallback((affirmation: string) => {
    setAffirmations(prev => [affirmation, ...prev]);
  }, []);
  
  const addMultipleAffirmations = useCallback((newAffirmations: string[]) => {
    setAffirmations(prev => [...newAffirmations, ...prev]);
  }, []);

  const removeAffirmation = useCallback((index: number) => {
    setAffirmations(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateActionInActivePlan = useCallback((id: string, updates: Partial<Action>) => {
    if (!activePlanId) return;
    setPlans(prevPlans => prevPlans.map(plan => {
      if (plan.id === activePlanId) {
        return {
          ...plan,
          actions: plan.actions.map(action => action.id === id ? { ...action, ...updates } : action)
        };
      }
      return plan;
    }));
  }, [activePlanId]);

  const addFeelingLogToActivePlan = useCallback((log: Omit<FeelingLog, 'id' | 'timestamp'>) => {
    if (!activePlanId) return;
    const newLog: FeelingLog = {
      ...log,
      id: `log-${Date.now()}`,
      timestamp: new Date(),
    };
    setPlans(prevPlans => prevPlans.map(plan => {
      if (plan.id === activePlanId) {
        return { ...plan, feelingHistory: [...plan.feelingHistory, newLog] };
      }
      return plan;
    }));
  }, [activePlanId]);
  
  const updateDailyLog = useCallback((date: string, logData: DailyLog) => {
    setDailyLogs(prev => ({
      ...prev,
      [date]: logData,
    }));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<Settings>) => {
      setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const addReview = useCallback((reviewData: Omit<Review, 'id' | 'date'>) => {
      const newReview: Review = {
          ...reviewData,
          id: `review-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
      };
      setReviews(prev => [...prev, newReview]);
  }, []);

  const isReviewDue = useCallback(() => {
    const sortedLogKeys = Object.keys(dailyLogs).sort();
    if(sortedLogKeys.length === 0) return { due: false };

    const lastReviewDate = reviews.length > 0 ? [...reviews].sort((a,b) => b.date.localeCompare(a.date))[0].date : null;

    const firstLogDate = sortedLogKeys[0];
    const startDate = lastReviewDate ? lastReviewDate : firstLogDate;
    
    // Get logs strictly after the last review date, or all logs if no review exists.
    const logsForCycle = sortedLogKeys.filter(date => {
        return lastReviewDate ? date > lastReviewDate : true;
    });

    if (logsForCycle.length >= settings.reviewCycle) {
        const periodStartDate = lastReviewDate ? getNextDay(lastReviewDate) : firstLogDate;
        const periodEndDate = logsForCycle[logsForCycle.length - 1];
        return { due: true, startDate: periodStartDate, endDate: periodEndDate, logsCount: logsForCycle.length };
    }

    return { due: false };
  }, [dailyLogs, reviews, settings.reviewCycle]);

  const getNextDay = (dateString: string) => {
      const date = new Date(dateString + 'T12:00:00Z');
      date.setDate(date.getDate() + 1);
      return date.toISOString().split('T')[0];
  }
  
    // --- DEV TOOL ---
    const addRandomLogs = useCallback((count: number, startDateStr: string) => {
        setDailyLogs(currentLogs => {
            const newLogs = { ...currentLogs };
            const allActions = plans.flatMap(p => p.actions.map(a => ({ actionId: a.id, planId: p.id })));
            
            if (allActions.length === 0) {
            console.warn("Nenhuma ação disponível para criar logs aleatórios.");
            return currentLogs;
            }

            let currentDate = new Date(startDateStr + 'T12:00:00Z');

            for (let i = 0; i < count; i++) {
            const dateKey = currentDate.toISOString().split('T')[0];
            
            // Avoid overwriting existing logs during testing
            if (newLogs[dateKey]) {
                currentDate.setDate(currentDate.getDate() + 1);
                continue;
            }

            const numActions = Math.floor(Math.random() * 3) + 1; // 1 to 3 actions
            const completedPlannedActions: any[] = [];
            const usedActionIds = new Set();
            for (let j = 0; j < numActions; j++) {
                const randomAction = allActions[Math.floor(Math.random() * allActions.length)];
                if (!usedActionIds.has(randomAction.actionId)) {
                    completedPlannedActions.push({ ...randomAction, comment: 'Log de teste' });
                    usedActionIds.add(randomAction.actionId);
                }
            }

            newLogs[dateKey] = {
                completedPlannedActions,
                completedOneOffActions: [],
                dailyNotes: 'Este é um diário gerado automaticamente para teste.'
            };
            
            currentDate.setDate(currentDate.getDate() + 1);
            }
            alert(`${count} diários de teste foram adicionados.`);
            return newLogs;
        });
    }, [plans]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            if (!(window as any).dev) {
                (window as any).dev = {};
            }
            (window as any).dev.addRandomLogs = addRandomLogs;
            console.log('Ferramentas de dev prontas. Use window.dev.addRandomLogs(numero_de_dias, "AAAA-MM-DD").');
        }
    }, [addRandomLogs]);

  const importState = useCallback((data: any) => {
    try {
        if (data && typeof data === 'object') {
            if (Array.isArray(data.plans)) setPlans(data.plans);
            if (Array.isArray(data.affirmations)) setAffirmations(data.affirmations);
            if (typeof data.dailyLogs === 'object' && data.dailyLogs !== null) setDailyLogs(data.dailyLogs);
            if (Array.isArray(data.reviews)) setReviews(data.reviews);
            if (typeof data.settings === 'object' && data.settings !== null) setSettings(data.settings);
            alert('Dados importados com sucesso!');
            return true;
        }
        throw new Error("Formato de arquivo inválido.");
    } catch (error) {
        console.error("Falha ao importar dados:", error);
        alert(`Erro ao importar dados: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
        return false;
    }
  }, []);

  const dataForExport = useCallback(() => {
      return { plans, affirmations, dailyLogs, reviews, settings };
  }, [plans, affirmations, dailyLogs, reviews, settings]);


  const contextValue: AppContextType = {
    plans,
    activePlanId,
    setActivePlanId,
    addPlan,
    updatePlan,
    deletePlan,
    getActivePlan,
    updateActionInActivePlan,
    affirmations,
    addAffirmation,
    addMultipleAffirmations,
    removeAffirmation,
    addFeelingLogToActivePlan,
    startNewPlan,
    cancelNewPlan,
    isCreatingPlan,
    dailyLogs,
    updateDailyLog,
    reviews,
    addReview,
    settings,
    updateSettings,
    isReviewDue,
    apiKey,
    setApiKey,
    importState,
    dataForExport,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;