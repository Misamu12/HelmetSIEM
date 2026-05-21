import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import type { AxiosInstance } from 'axios';
import type { MachinesListProps } from '../types';

const MachinesList: React.FC<MachinesListProps> = ({ 
    machines, 
    selectedMachine, 
    onSelectMachine, 
    token, 
    onRefresh 
}) => {
    const [deleting, setDeleting] = useState<number | null>(null);

    const api: AxiosInstance = axios.create({
        baseURL: 'http://localhost:5000/api',
        headers: { Authorization: `Bearer ${token}` }
    });

    const handleDelete = async (machineId: number): Promise<void> => {
        if (!window.confirm('Supprimer cette machine ?')) return;
        
        setDeleting(machineId);
        try {
            await api.delete(`/machines/${machineId}`);
            toast.success('Machine supprimée');
            onRefresh();
            if (selectedMachine?.id === machineId) {
                onSelectMachine(null);
            }
        } catch (error: unknown) {
            console.error('Erreur suppression machine:', error);
            toast.error('Erreur suppression');
        } finally {
            setDeleting(null);
        }
    };

    const getStatusColor = (status: string): string => {
        if (status === 'up') return '#2ecc71';
        if (status === 'warning') return '#f39c12';
        return '#e74c3c';
    };

    const getStatusText = (status: string): string => {
        if (status === 'up') return 'Opérationnel';
        if (status === 'warning') return 'Attention';
        return 'Hors ligne';
    };

    if (machines.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                Aucune machine configurée. Cliquez sur "Ajouter machine" pour commencer.
            </div>
        );
    }

    return (
        <div>
            <h3>🖥️ Machines supervisées ({machines.length})</h3>
            <div style={{ display: 'grid', gap: '10px' }}>
                {machines.map(machine => (
                    <div
                        key={machine.id}
                        style={{
                            background: selectedMachine?.id === machine.id ? '#ecf0f1' : 'white',
                            border: `2px solid ${selectedMachine?.id === machine.id ? getStatusColor(machine.status) : '#ddd'}`,
                            borderRadius: '8px',
                            padding: '15px',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                        }}
                        onClick={() => onSelectMachine(machine)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                    <span style={{
                                        width: '10px',
                                        height: '10px',
                                        borderRadius: '50%',
                                        background: getStatusColor(machine.status),
                                        display: 'inline-block',
                                        animation: machine.status === 'up' ? 'pulse 2s infinite' : 'none'
                                    }}></span>
                                    <strong style={{ fontSize: '16px' }}>{machine.hostname}</strong>
                                    <span style={{ color: '#666', fontSize: '12px', fontFamily: 'monospace' }}>{machine.ip}</span>
                                    <span style={{ 
                                        fontSize: '11px', 
                                        padding: '2px 8px', 
                                        borderRadius: '12px',
                                        background: getStatusColor(machine.status) + '20',
                                        color: getStatusColor(machine.status)
                                    }}>
                                        {getStatusText(machine.status)}
                                    </span>
                                </div>
                                <div style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>
                                    {machine.os || 'OS inconnu'} • 
                                    Dernière vérification: {machine.last_check ? new Date(machine.last_check).toLocaleString() : 'Jamais'}
                                    {machine.last_cpu !== undefined && machine.last_cpu !== null && (
                                        <> • CPU: <strong>{machine.last_cpu.toFixed(1)}%</strong></>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(machine.id);
                                }}
                                disabled={deleting === machine.id}
                                style={{
                                    background: '#e74c3c',
                                    color: 'white',
                                    border: 'none',
                                    padding: '5px 12px',
                                    borderRadius: '5px',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    opacity: deleting === machine.id ? 0.6 : 1
                                }}
                            >
                                {deleting === machine.id ? '...' : '🗑️ Supprimer'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <style>
                {`
                    @keyframes pulse {
                        0% { opacity: 1; }
                        50% { opacity: 0.5; }
                        100% { opacity: 1; }
                    }
                `}
            </style>
        </div>
    );
};

export default MachinesList;
