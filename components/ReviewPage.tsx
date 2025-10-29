import React, { useState, useMemo } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { generateReviewFeedback } from '../utils/gemini';
import { Action } from '../types';

interface ReviewPageProps {
    period: {
        startDate: string;
        endDate: string;
    };
    onFinish: () => void;
}

export const ReviewPage: React.FC<ReviewPageProps> = ({ period, onFinish }) => {
    const { dailyLogs, plans, addReview } = useAppContext();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [aiFeedback, setAiFeedback] = useState('');
    const [reviewInputs, setReviewInputs] = useState({
        whatWorked: '',
        whatNeedsChange: '',
        whatToRest: '',
        coherenceCheck: '',
    });

    const findActionDetails = (actionId: string): Action | undefined => {
        for (const plan of plans) {
            const action = plan.actions.find(a => a.id === actionId);
            if (action) return action;
        }
        return undefined;
    };

    const completedActionsSummary = useMemo(() => {
        const summary: Record<string, { name: string; count: number; planId: string; }> = {};
        Object.entries(dailyLogs).forEach(([date, log]) => {
            if (date >= period.startDate && date <= period.endDate) {
                log.completedPlannedActions.forEach(pa => {
                    const details = findActionDetails(pa.actionId);
                    if (details) {
                        if (summary[pa.actionId]) {
                            summary[pa.actionId].count++;
                        } else {
                            summary[pa.actionId] = { name: details.name, count: 1, planId: pa.planId };
                        }
                    }
                });
                 log.completedOneOffActions.forEach(oa => {
                    if (summary[oa.id]) {
                        summary[oa.id].count++;
                    } else {
                        summary[oa.id] = { name: oa.name, count: 1, planId: oa.planId };
                    }
                });
            }
        });
        return Object.values(summary);
    }, [dailyLogs, period, plans]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setReviewInputs(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        const feedback = await generateReviewFeedback(reviewInputs);
        setAiFeedback(feedback);
        addReview({ ...reviewInputs, completedActionsSummary, periodStartDate: period.startDate, periodEndDate: period.endDate, aiFeedback: feedback });
        setIsLoading(false);
        setStep(2);
    };

    const isSubmitDisabled = Object.values(reviewInputs).some(input => input.trim() === '');
    
    const markdownToHtml = (text: string) => {
        let html = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
            .replace(/\*(.*?)\*/g, '<em>$1</em>')     // Italic
            .replace(/(\r\n|\n|\r)/gm, '<br>');      // Line breaks
        return { __html: html };
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
            <div className="bg-white/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-secondary">
                {step === 1 && (
                    <>
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-text">Revisão do Ciclo</h1>
                            <p className="text-text-light">Um momento de pausa para aprender e celebrar seu progresso.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h2 className="text-xl font-semibold mb-3 text-text">Ações Concluídas</h2>
                                <div className="bg-white p-4 rounded-lg border border-secondary max-h-96 overflow-y-auto">
                                    {completedActionsSummary.length > 0 ? (
                                        <ul className="space-y-2">
                                            {completedActionsSummary.map((item, index) => (
                                                <li key={index} className="flex justify-between items-center text-text">
                                                    <span>{item.name}</span>
                                                    <span className="font-semibold bg-primary px-2 py-0.5 rounded-full text-sm">{item.count}x</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-text-light">Nenhuma ação concluída neste período.</p>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="font-semibold text-text">O que funcionou e fluiu?</label>
                                    <textarea name="whatWorked" value={reviewInputs.whatWorked} onChange={handleInputChange} rows={3} className="w-full mt-1 p-2 border border-secondary rounded-lg bg-white" placeholder="Celebre o que floresceu..."></textarea>
                                </div>
                                <div>
                                    <label className="font-semibold text-text">O que precisa mudar?</label>
                                    <textarea name="whatNeedsChange" value={reviewInputs.whatNeedsChange} onChange={handleInputChange} rows={3} className="w-full mt-1 p-2 border border-secondary rounded-lg bg-white" placeholder="Ajuste o que te travou..."></textarea>
                                </div>
                                <div>
                                    <label className="font-semibold text-text">O que pode descansar?</label>
                                    <textarea name="whatToRest" value={reviewInputs.whatToRest} onChange={handleInputChange} rows={3} className="w-full mt-1 p-2 border border-secondary rounded-lg bg-white" placeholder="Desapegue do que não faz mais sentido..."></textarea>
                                </div>
                                <div>
                                    <label className="font-semibold text-text">Minhas ações estão coerentes?</label>
                                    <textarea name="coherenceCheck" value={reviewInputs.coherenceCheck} onChange={handleInputChange} rows={3} className="w-full mt-1 p-2 border border-secondary rounded-lg bg-white" placeholder="Avalie em relação ao seu corpo, tempo e contexto..."></textarea>
                                </div>
                            </div>
                        </div>

                        <div className="text-center mt-8">
                            <button onClick={handleSubmit} disabled={isLoading || isSubmitDisabled} className="px-8 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-opacity-90 transition disabled:bg-gray-300">
                                {isLoading ? 'Analisando...' : 'Analisar e Salvar Revisão'}
                            </button>
                        </div>
                    </>
                )}
                {step === 2 && (
                    <div className="text-center">
                        <h1 className="text-3xl font-bold text-accent mb-4">Ciclo Fechado com Sucesso!</h1>
                        <p className="text-text-light mb-6">Aqui está uma reflexão gentil para te guiar no próximo ciclo.</p>
                        <div className="bg-white p-6 rounded-lg border border-secondary text-left mb-8 prose">
                           <div dangerouslySetInnerHTML={markdownToHtml(aiFeedback)} />
                        </div>
                        <button onClick={onFinish} className="px-8 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-opacity-90 transition">
                            Começar um Novo Ciclo
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
