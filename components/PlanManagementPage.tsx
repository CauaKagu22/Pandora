import React from 'react';
import { DailyControl } from './DailyControl';
import { Plan } from '../types';

interface PlanManagementPageProps {
    onSelectPlan: (planId: string) => void;
    onAddNewPlan: () => void;
    onEditPlan: (plan: Plan) => void;
    onStartReview: () => void;
}

export const PlanManagementPage: React.FC<PlanManagementPageProps> = (props) => {
  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-secondary">
            <DailyControl {...props} />
        </div>
    </div>
  )
}