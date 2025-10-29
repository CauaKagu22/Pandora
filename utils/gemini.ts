

import { GoogleGenAI, Type } from "@google/genai";

const GEMINI_API_KEY = 'gemini-api-key';

const getAiClient = () => {
    const apiKey = localStorage.getItem(GEMINI_API_KEY);
    if (!apiKey) {
        throw new Error("API Key not set");
    }
    return new GoogleGenAI({ apiKey });
};

export async function generateGoalSuggestions(currentGoal: string): Promise<string[]> {
    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Com base na metodologia do Planejamento Circular, que preza por bem-estar e metas gentis, reescreva a seguinte meta em 3 versões mais sustentáveis e alinhadas. Meta do usuário: "${currentGoal}".`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        suggestions: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        }
                    }
                },
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        return result.suggestions || [];
    } catch (error) {
        if (error instanceof Error && error.message === "API Key not set") {
             alert('Por favor, adicione sua chave da API do Gemini nas configurações.');
        } else {
            console.error("Error generating goal suggestions:", error);
        }
        return [];
    }
}

export async function generateActionBrainstorm(goal: string): Promise<{ id: string; name: string }[]> {
     try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Para a meta "${goal}", sugira de 5 a 7 rotas de ação. Cada ação deve ter um nome curto e direto, com no máximo 10 palavras. Foque em ações práticas que se encaixariam nas categorias de Renda, Criativa ou Restaurativa.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                     type: Type.OBJECT,
                    properties: {
                        actions: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        }
                    }
                },
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        return (result.actions || []).map((name: string) => ({ id: `bs-${Date.now()}-${Math.random()}`, name }));
    } catch (error) {
        if (error instanceof Error && error.message === "API Key not set") {
             alert('Por favor, adicione sua chave da API do Gemini nas configurações.');
        } else {
            console.error("Error generating action brainstorm:", error);
        }
        return [];
    }
}


export async function generateAffirmations(): Promise<string[]> {
    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "Crie 5 afirmações gentis e produtivas sobre autocuidado, progresso e alcançar metas sem culpa. Comece com 'Eu'.",
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                     type: Type.OBJECT,
                    properties: {
                        affirmations: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        }
                    }
                },
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        return result.affirmations || [];
    } catch (error) {
        if (error instanceof Error && error.message === "API Key not set") {
             alert('Por favor, adicione sua chave da API do Gemini nas configurações.');
        } else {
            console.error("Error generating affirmations:", error);
        }
        return [];
    }
}

export async function generateReviewFeedback(inputs: { whatWorked: string, whatNeedsChange: string, whatToRest: string, coherenceCheck: string }): Promise<string> {
    try {
        const ai = getAiClient();
        const prompt = `
        Você é um conselheiro gentil e empático, especialista na metodologia do Planejamento Circular. Sua comunicação é sempre não-violenta, focada em acolhimento e aprendizado, sem culpa.
        Analise as seguintes reflexões de um usuário sobre seu ciclo de planejamento.

        O que funcionou e fluiu: "${inputs.whatWorked}"
        O que precisa mudar: "${inputs.whatNeedsChange}"
        O que pode descansar: "${inputs.whatToRest}"
        Coerência das ações com corpo, tempo e contexto: "${inputs.coherenceCheck}"

        Com base nisso, escreva um feedback amoroso e encorajador. Ofereça 1 ou 2 sugestões práticas e gentis para o próximo ciclo. Ajude o usuário a identificar padrões e a celebrar o progresso, não a perfeição. Seja breve e direto. Formate a resposta usando markdown simples (negrito, itálico e listas).
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        if (error instanceof Error && error.message === "API Key not set") {
             alert('Por favor, adicione sua chave da API do Gemini nas configurações.');
             return "Chave da API não configurada. Por favor, adicione-a nas configurações para receber feedback.";
        } else {
            console.error("Error generating review feedback:", error);
            return "Houve um erro ao gerar o feedback. Por favor, tente novamente.";
        }
    }
}