import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ClockIcon, ServerIcon, TrashIcon } from './Icons';
import type { AxiosInstance } from 'axios';
import type { MachinesListProps } from '../types';
import { API_URL } from '../config';

const MachinesList: React.FC<MachinesListProps> = ({
    machines,
    selectedMachine,
    onSelectMachine,
    token,
    onRefresh
}) => {
    const [deleting, setDeleting] = useState<number | null>(null);

    const api: AxiosInstance = axios.create({
        baseURL: API_URL,
        headers: { Authorization: `Bearer ${token}` }
    });

    const handleDelete = async (machineId: number): Promise<void> => {
        if (!window.confirm('Supprimer cette machine ?')) return;

        setDeleting(machineId);
        try {
            await api.delete(`/machines/${machineId}`);
            toast.success('Machine supprimée');
            void onRefresh();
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
        if (status === 'up') return '#49d17d';
        if (status === 'warning') return '#ffb454';
        return '#ff6b6b';
    };

    const getStatusText = (status: string): string => {
        if (status === 'up') return 'Opérationnel';
        if (status === 'warning') return 'Attention';
        return 'Hors ligne';
    };

    if (machines.length === 0) {
        return (
            <div className="panel panel--empty">
                <ServerIcon className="empty-state__icon" />
                <p>Aucune machine configurée. Utilise l’onglet d’ajout pour enregistrer ton premier actif.</p>
            </div>
        );
    }

    return (
        <section className="panel">
            <div className="panel-header">
                <div>
                    <p className="app-eyebrow">Assets Inventory</p>
                    <h3 className="panel__title">Machines supervisées</h3>
                </div>
                <span className="status-chip">{machines.length} actifs</span>
            </div>

            <div className="machine-grid">
                {machines.map((machine) => (
                    <div
                        key={machine.id}
                        className={`machine-card ${selectedMachine?.id === machine.id ? 'machine-card--selected' : ''}`}
                        onClick={() => onSelectMachine(machine)}
                    >
                        <div className="machine-card__header">
                            <div className="machine-card__identity">
                                <div className="machine-card__glyph">
                                    <ServerIcon className="app-icon" />
                                </div>
                                <div>
                                    <strong>{machine.hostname}</strong>
                                    <p>{machine.ip}</p>
                                </div>
                            </div>
                            <span className="status-pill" style={{ color: getStatusColor(machine.status), borderColor: `${getStatusColor(machine.status)}55` }}>
                                <span className="status-pill__dot" style={{ background: getStatusColor(machine.status) }}></span>
                                {getStatusText(machine.status)}
                            </span>
                        </div>

                        <div className="machine-card__meta">
                            <span>{machine.os || 'OS inconnu'}</span>
                            <span className="machine-card__time">
                                <ClockIcon className="app-icon" />
                                {machine.last_check ? new Date(machine.last_check).toLocaleString() : 'Jamais vérifiée'}
                            </span>
                        </div>

                        <div className="machine-card__footer">
                            <div className="machine-card__stat">
                                <span>Charge CPU</span>
                                <strong>
                                    {machine.last_cpu !== undefined && machine.last_cpu !== null ? `${machine.last_cpu.toFixed(1)}%` : '--'}
                                </strong>
                            </div>
                            <button
                                onClick={(event) => {
                                    event.stopPropagation();
                                    void handleDelete(machine.id);
                                }}
                                disabled={deleting === machine.id}
                                className="icon-button icon-button--danger"
                            >
                                <TrashIcon className="app-icon" />
                                <span>{deleting === machine.id ? 'Suppression...' : 'Supprimer'}</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default MachinesList;
