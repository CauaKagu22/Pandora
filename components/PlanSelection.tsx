
import React from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getActionColor } from '../utils/colorUtils';
import PencilIcon from './icons/PencilIcon';
import TrashIcon from './icons/TrashIcon';
import { Plan } from '../types';

interface PlanSelectionProps {
    onSelectPlan: (planId: string) => void;
    onAddNewPlan: () => void;
    onEditPlan: (plan: Plan) => void;
}

export const PlanSelection: React.FC<PlanSelectionProps> = ({ onSelectPlan, onAddNewPlan, onEditPlan }) => {
    const { plans, deletePlan } = useAppContext();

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
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-text">Gerenciar Planos</h1>
                <p className="text-lg text-text-light mt-1">Selecione, edite ou crie um novo plano.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map(plan => (
                    <div 
                        key={plan.id} 
                        onClick={() => onSelectPlan(plan.id)}
                        className="relative bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-secondary cursor-pointer hover:shadow-xl hover:border-accent transition-all duration-300 transform hover:-translate-y-1 flex flex-col items-center justify-center text-center group"
                    >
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
                ))}
                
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
        </div>
    );
};