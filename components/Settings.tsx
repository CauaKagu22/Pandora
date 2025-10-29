import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../hooks/useAppContext';

const reviewOptions = [
    { label: 'Semanal', days: 7 },
    { label: 'Quinzenal', days: 15 },
    { label: 'Mensal', days: 30 },
];

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const { settings, updateSettings, apiKey, setApiKey, dataForExport, importState } = useAppContext();
    const [localApiKey, setLocalApiKey] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (apiKey) {
            setLocalApiKey(apiKey);
        }
    }, [apiKey]);

    const handleCycleChange = (days: number) => {
        updateSettings({ reviewCycle: days });
    };

    const handleSaveApiKey = () => {
        if (localApiKey.trim()) {
            setApiKey(localApiKey.trim());
        } else {
            alert('Por favor, insira uma chave da API.');
        }
    }

    const handleExport = () => {
        try {
            const state = dataForExport();
            const jsonString = JSON.stringify(state, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const date = new Date().toISOString().split('T')[0];
            a.download = `backup-pandora-${date}.pandora`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Erro ao exportar dados:", error);
            alert("Não foi possível exportar os dados.");
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') throw new Error("Não foi possível ler o arquivo.");
                const data = JSON.parse(text);
                if (importState(data)) {
                    onClose();
                }
            } catch (error) {
                console.error("Erro ao importar arquivo:", error);
                alert("Arquivo de backup inválido ou corrompido.");
            }
        };
        reader.onerror = () => {
            alert("Erro ao ler o arquivo.");
        };
        reader.readAsText(file);
        
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div className="bg-background rounded-2xl shadow-2xl p-8 w-full max-w-lg m-4 transform transition-all duration-300" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-semibold text-text">Configurações</h2>
                    <button onClick={onClose} className="text-text-light hover:text-text text-2xl">&times;</button>
                </div>
                
                <div className="space-y-8">
                    <div>
                        <h3 className="text-lg font-medium text-text mb-2">Chave da API do Google Gemini</h3>
                        <div className="flex gap-2">
                            <input
                                id="apiKeyInput"
                                type="password"
                                value={localApiKey}
                                onChange={(e) => setLocalApiKey(e.target.value)}
                                placeholder="Cole sua chave da API aqui"
                                className="flex-grow p-2 border border-secondary rounded-lg bg-white focus:ring-2 focus:ring-accent focus:outline-none transition"
                            />
                            <button
                                onClick={handleSaveApiKey}
                                className="px-4 py-2 bg-accent text-white font-semibold rounded-lg hover:bg-opacity-90 transition"
                            >
                                Salvar
                            </button>
                        </div>
                        <p className="text-xs text-text-light mt-1">Sua chave é salva apenas no seu navegador. <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">Obtenha sua chave aqui.</a></p>
                    </div>

                    <div>
                        <h3 className="text-lg font-medium text-text mb-2">Frequência da Revisão do Ciclo</h3>
                        <div className="flex flex-wrap gap-2">
                            {reviewOptions.map(option => (
                                <button
                                    key={option.days}
                                    onClick={() => handleCycleChange(option.days)}
                                    className={`px-4 py-2 rounded-lg transition font-medium ${
                                        settings.reviewCycle === option.days
                                            ? 'bg-accent text-white shadow'
                                            : 'bg-white hover:bg-primary/50 border border-secondary'
                                    }`}
                                >
                                    {option.label} ({option.days} dias)
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-6 border-t border-secondary">
                        <h3 className="text-lg font-medium text-text mb-2">Backup e Restauração</h3>
                        <p className="text-text-light mb-3 text-sm">Salve seus dados em um arquivo para backup ou para usar em outro dispositivo. Sua chave de API não é exportada.</p>
                        <div className="flex gap-4">
                            <button onClick={handleExport} className="flex-1 px-4 py-2 bg-blue-100 text-blue-800 font-semibold rounded-lg hover:bg-blue-200 transition">
                                Exportar Dados
                            </button>
                            <button onClick={handleImportClick} className="flex-1 px-4 py-2 bg-green-100 text-green-800 font-semibold rounded-lg hover:bg-green-200 transition">
                                Importar Dados
                            </button>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pandora,.json" className="hidden" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
