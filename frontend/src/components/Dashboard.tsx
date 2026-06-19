import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Socket, io } from 'socket.io-client';
import MachinesList from '../components/MachinesList';
import AddMachine from '../components/AddMachine';
import MetricsChart from '../components/MetricsChart';
import AlertsList from '../components/AlertsList';
import { ActivityIcon, AlertIcon, CpuIcon, MemoryIcon, PlusIcon, ServerIcon } from './Icons';
import type { AxiosInstance } from 'axios';
import type { Machine, Metrics, DashboardProps, WebSocketMetrics } from '../types';
import { API_BASE_URL, API_URL } from '../config';

type TabType = 'machines' | 'alerts' | 'add' | 'charts';

const Dashboard: React.FC<DashboardProps> = ({ token }) => {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
    const [metrics, setMetrics] = useState<Metrics[]>([]);
    const [activeTab, setActiveTab] = useState<TabType>('machines');

    const api: AxiosInstance = useMemo(() => axios.create({
        baseURL: API_URL,
        headers: { Authorization: `Bearer ${token}` }
    }), [token]);

    const loadMachines = useCallback(async (): Promise<void> => {
        try {
            const response = await api.get<Machine[]>('/machines');
            setMachines(response.data);
            if (response.data.length > 0 && !selectedMachine) {
                setSelectedMachine(response.data[0]);
            }
        } catch (error) {
            console.error('Erreur chargement machines:', error);
        }
    }, [api, selectedMachine]);

    const loadMetrics = useCallback(async (machineId: number): Promise<void> => {
        try {
            const response = await api.get<Metrics[]>(`/metrics/${machineId}?limit=30`);
            setMetrics(response.data);
        } catch (error) {
            console.error('Erreur chargement métriques:', error);
        }
    }, [api]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            void loadMachines();
        }, 0);

        const newSocket: Socket = io(API_BASE_URL);
        newSocket.on('new_metrics', (data: WebSocketMetrics) => {
            if (selectedMachine && data.machine_id === selectedMachine.id) {
                void loadMetrics(selectedMachine.id);
            }
        });

        return () => {
            clearTimeout(timeout);
            newSocket.close();
        };
    }, [loadMachines, loadMetrics, selectedMachine]);

    useEffect(() => {
        if (selectedMachine) {
            const timeout = setTimeout(() => {
                void loadMetrics(selectedMachine.id);
            }, 0);
            return () => clearTimeout(timeout);
        }
    }, [loadMetrics, selectedMachine]);

    const handleMachineSelect = (machine: Machine | null): void => {
        setSelectedMachine(machine);
        setActiveTab(machine ? 'charts' : 'machines');
    };

    const handleMachineAdded = (): void => {
        void loadMachines();
    };

    const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
        { id: 'machines', label: 'Machines', icon: <ServerIcon className="app-icon" /> },
        { id: 'alerts', label: 'Alertes', icon: <AlertIcon className="app-icon" /> },
        { id: 'add', label: 'Ajouter', icon: <PlusIcon className="app-icon" /> }
    ];

    if (selectedMachine && activeTab === 'charts') {
        tabs.push({ id: 'charts', label: selectedMachine.hostname, icon: <ActivityIcon className="app-icon" /> });
    }

    const warningMachines = machines.filter((machine) => machine.status === 'warning' || machine.status === 'down').length;
    const healthyMachines = machines.filter((machine) => machine.status === 'up').length;
    const latestCpu = selectedMachine?.last_cpu ?? null;

    return (
        <div className="dashboard-shell">
            <section className="overview-grid">
                <article className="overview-card">
                    <div className="overview-card__icon">
                        <ServerIcon className="app-icon" />
                    </div>
                    <div>
                        <p className="overview-card__label">Machines</p>
                        <strong className="overview-card__value">{machines.length}</strong>
                    </div>
                </article>
                <article className="overview-card">
                    <div className="overview-card__icon overview-card__icon--warning">
                        <AlertIcon className="app-icon" />
                    </div>
                    <div>
                        <p className="overview-card__label">À surveiller</p>
                        <strong className="overview-card__value">{warningMachines}</strong>
                    </div>
                </article>
                <article className="overview-card">
                    <div className="overview-card__icon overview-card__icon--accent">
                        <CpuIcon className="app-icon" />
                    </div>
                    <div>
                        <p className="overview-card__label">CPU observé</p>
                        <strong className="overview-card__value">{latestCpu !== null ? `${latestCpu.toFixed(1)}%` : '--'}</strong>
                    </div>
                </article>
                <article className="overview-card">
                    <div className="overview-card__icon overview-card__icon--success">
                        <MemoryIcon className="app-icon" />
                    </div>
                    <div>
                        <p className="overview-card__label">Machines saines</p>
                        <strong className="overview-card__value">{healthyMachines}</strong>
                    </div>
                </article>
            </section>

            <section className="panel panel--hero">
                <div>
                    <p className="app-eyebrow">Threat & Asset Visibility</p>
                    <h3 className="panel__title">Vue opérationnelle inspirée des dashboards SIEM professionnels</h3>
                </div>
                <div className="status-inline">
                    <span className="status-chip status-chip--success">Flux temps réel</span>
                    <span className="status-chip">{selectedMachine?.hostname || 'Aucune machine sélectionnée'}</span>
                </div>
            </section>

            <div className="section-tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`section-tab ${activeTab === tab.id ? 'section-tab--active' : ''}`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'machines' && (
                <MachinesList
                    machines={machines}
                    selectedMachine={selectedMachine}
                    onSelectMachine={handleMachineSelect}
                    token={token}
                    onRefresh={loadMachines}
                />
            )}

            {activeTab === 'alerts' && <AlertsList token={token} />}

            {activeTab === 'add' && <AddMachine token={token} onMachineAdded={handleMachineAdded} />}

            {activeTab === 'charts' && selectedMachine && (
                <div className="panel">
                    <div className="panel-header">
                        <div>
                            <p className="app-eyebrow">Selected Asset</p>
                            <h3 className="panel__title">Métriques détaillées de {selectedMachine.hostname}</h3>
                        </div>
                        <span className="status-chip">{selectedMachine.ip}</span>
                    </div>
                    <MetricsChart metrics={metrics} type="cpu" title="CPU (%)" color="#ff6b6b" />
                    <MetricsChart metrics={metrics} type="ram" title="RAM (%)" color="#5dade2" />
                    <MetricsChart metrics={metrics} type="disk" title="Disque (%)" color="#36d399" />
                </div>
            )}
        </div>
    );
};

export default Dashboard;
