

import React, { useState } from 'react';
import AppContextProvider from './contexts/AppContext';
import { useAppContext } from './hooks/useAppContext';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { SelfConcept } from './components/SelfConcept';
import { PlanManagementPage } from './components/PlanManagementPage';
import { ReviewPage } from './components/ReviewPage';
import { Plan } from './types';

type View = 'planSelection' | 'dashboard' | 'selfConcept' | 'review' | 'reviewHistory';

const AppContent: React.FC = () => {
  const { plans, activePlanId, isCreatingPlan, setActivePlanId, startNewPlan, cancelNewPlan, isReviewDue } = useAppContext();
  const [currentView, setCurrentView] = useState<View>('planSelection');
  const [planToEdit, setPlanToTdit] = useState<Plan | null>(null);
  const [reviewPeriod, setReviewPeriod] = useState<{ startDate: string; endDate: string; } | null>(null);

  const navigateToDashboard = (planId: string) => {
    setActivePlanId(planId);
    setCurrentView('dashboard');
  }

  const navigateToPlanSelection = () => {
    setActivePlanId(null);
    setCurrentView('planSelection');
  }
  
  const navigateToOnboarding = () => {
      startNewPlan();
  }
  
  const handleEditPlan = (plan: Plan) => {
    setPlanToTdit(plan);
  }

  const handleStartReview = () => {
    const reviewStatus = isReviewDue();
    if (reviewStatus.due && reviewStatus.startDate && reviewStatus.endDate) {
      setReviewPeriod({ startDate: reviewStatus.startDate, endDate: reviewStatus.endDate });
      setCurrentView('review');
    }
  }

  const handleFinishEditing = () => {
    const wasEditing = !!planToEdit;
    const wasCreating = isCreatingPlan;

    setPlanToTdit(null);
    cancelNewPlan();

    if (wasCreating) {
        setCurrentView('dashboard');
    } else if (wasEditing) {
        setCurrentView('planSelection');
    }
  }

  if ((plans.length === 0 && !isCreatingPlan) || isCreatingPlan || planToEdit) {
    return <Onboarding planToEdit={planToEdit} onFinish={handleFinishEditing} />;
  }

  let viewComponent;
  switch(currentView) {
    case 'planSelection':
      viewComponent = <PlanManagementPage onSelectPlan={navigateToDashboard} onAddNewPlan={navigateToOnboarding} onEditPlan={handleEditPlan} onStartReview={handleStartReview} />;
      break;
    case 'dashboard':
      if (activePlanId) {
        viewComponent = <Dashboard onNavigateToSelfConcept={() => setCurrentView('selfConcept')} onNavigateToPlanSelection={navigateToPlanSelection} />;
      } else {
        navigateToPlanSelection();
        viewComponent = <PlanManagementPage onSelectPlan={navigateToDashboard} onAddNewPlan={navigateToOnboarding} onEditPlan={handleEditPlan} onStartReview={handleStartReview} />;
      }
      break;
    case 'selfConcept':
      viewComponent = <SelfConcept onBack={() => setCurrentView('dashboard')} />;
      break;
    case 'review':
        if (reviewPeriod) {
            viewComponent = <ReviewPage period={reviewPeriod} onFinish={() => { setReviewPeriod(null); setCurrentView('planSelection'); }} />
        } else {
            setCurrentView('planSelection'); // Fallback
        }
        break;
    default:
      viewComponent = <PlanManagementPage onSelectPlan={navigateToDashboard} onAddNewPlan={navigateToOnboarding} onEditPlan={handleEditPlan} onStartReview={handleStartReview} />;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      {viewComponent}
    </main>
  );
};

const App: React.FC = () => {
  return (
    <AppContextProvider>
      <AppContent />
    </AppContextProvider>
  );
};

export default App;