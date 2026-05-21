import React, { useState, useEffect } from 'react';
import axios, { AxiosInstance } from 'axios';
import { Socket, io } from 'socket.io-client';
import MachinesList from './MachinesList';
import AddMachine from './AddMachine';
import MetricsChart from './MetricsChart';
import AlertsList from './AlertsList';
import { Machine, Metrics, DashboardProps } from '../types';

type TabType = 'machines' | 'alerts' | 'add' | 'charts';

const Dashboard: React.FC<DashboardProps> = ({ token }) => {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
    const [metrics, setMetrics] = useState<Metrics[]>([]);
    const [activeTab, setActiveTab] = useState<TabType>('machines');
    const [socket, setSocket] = useState<Socket | null>(null);

    const api: AxiosInstance = axios.create({
        baseURL: 'http://localhost:5000/api',
        headers: { Authorization: `Bearer ${token}` }
    });

    useEffect(() => {
        loadMachines();
        
        const newSocket: Socket = io('http://localhost:5000');
        setSocket(newSocket);
        
        newSocket.on('new_metrics', (data: any) => {
            if (selectedMachine && data.machine_id === selectedMachine.id) {
                loadMetrics(selectedMachine.id);
            }
        });
        
        return () => {
            newSocket.close();
        };
    }, []);

    useEffect(() => {
        if (selectedMachine) {
            loadMetrics(selectedMachine.id);
        }
    }, [selectedMachine]);

    const loadMachines = async (): Promise<void> => {
        try {
            const response = await api.get<Machine[]>('/machines');
            setMachines(response.data);
            if (response.data.length > 0 && !selectedMachine) {
                setSelectedMachine(response.data[0]);
            }
        } catch (error) {
            console.error('Erreur chargement machines:', error);
        }
    };

    const loadMetrics = async (machineId: number): Promise<void> => {
        try {
            const response = await api.get<Metrics[]>(`/metrics/${machineId}?limit=30`);
            setMetrics(response.data);
        } catch (error) {
            console.error('Erreur chargement métriques:', error);
        }
    };

    const handleMachineSelect = (machine: Machine): void => {
        setSelectedMachine(machine);
        setActiveTab('charts');
    };

    const handleMachineAdded = (): void => {
        loadMachines();
    };

    const tabs: { id: TabType; label: string; color: string }[] = [
        { id: 'machines', label: ' Machines', color: '#3498db' },
        { id: 'alerts', label: '🚨 Alertes', color: '#e74c3c' },
        { id: 'add', label: ' Ajouter machine', color: '#2ecc71' }
    ];

    if (selectedMachine && activeTab === 'charts') {
        tabs.push({ id: 'charts', label: ` ${selectedMachine.hostname}`, color: '#9b59b6' });
    }

    return (
        <div>
            <div style={{ marginBottom: '20px', borderBottom: '2px solid #eee', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            padding: '10px 20px',
                            background: activeTab === tab.id ? tab.color : '#ecf0f1',
                            color: activeTab === tab.id ? 'white' : '#333',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                        }}
                    >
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

            {activeTab === 'alerts' && (
                <AlertsList token={token} />
            )}

            {activeTab === 'add' && (
                <AddMachine token={token} onMachineAdded={handleMachineAdded} />
            )}

            {activeTab === 'charts' && selectedMachine && (
                <div>
                    <h3>Métriques détaillées - {selectedMachine.hostname}</h3>
                    <MetricsChart metrics={metrics} type="cpu" title="CPU (%)" color="#e74c3c" />
                    <MetricsChart metrics={metrics} type="ram" title="RAM (%)" color="#3498db" />
                    <MetricsChart metrics={metrics} type="disk" title="Disque (%)" color="#2ecc71" />
                </div>
            )}
        </div>
    );
};

export default Dashboard;