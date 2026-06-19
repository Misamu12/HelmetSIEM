import React, { useState } from 'react';
import axios, { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { PlusIcon, ServerIcon, ShieldIcon } from './Icons';
import type { AxiosInstance } from 'axios';
import type { AddMachineProps, MachineFormData } from '../types';
import { API_URL } from '../config';

const AddMachine: React.FC<AddMachineProps> = ({ token, onMachineAdded }) => {
    const [formData, setFormData] = useState<MachineFormData>({
        hostname: '',
        ip: '',
        os: '',
        ssh_username: '',
        ssh_password: '',
        use_agent: false
    });
    const [loading, setLoading] = useState<boolean>(false);

    const api: AxiosInstance = axios.create({
        baseURL: API_URL,
        headers: { Authorization: `Bearer ${token}` }
    });

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        setLoading(true);

        try {
            await api.post('/machines', formData);
            toast.success('Machine ajoutée avec succès');
            setFormData({
                hostname: '',
                ip: '',
                os: '',
                ssh_username: '',
                ssh_password: '',
                use_agent: false
            });
            onMachineAdded();
        } catch (error: unknown) {
            const message = isAxiosError<{ error?: string }>(error)
                ? (error.response?.data?.error || 'Erreur ajout machine')
                : 'Erreur ajout machine';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="panel">
            <div className="panel-header">
                <div>
                    <p className="app-eyebrow">Asset Enrollment</p>
                    <h3 className="panel__title">Ajouter une machine</h3>
                </div>
                <span className="status-chip"><PlusIcon className="app-icon" />Nouvel actif</span>
            </div>

            <form onSubmit={handleSubmit} className="form-grid">
                <label className="form-field">
                    <span>Hostname</span>
                    <input type="text" value={formData.hostname} onChange={(event) => setFormData({ ...formData, hostname: event.target.value })} placeholder="srv-web-01" required />
                </label>

                <label className="form-field">
                    <span>Adresse IP</span>
                    <input type="text" value={formData.ip} onChange={(event) => setFormData({ ...formData, ip: event.target.value })} placeholder="192.168.1.100" required />
                </label>

                <label className="form-field">
                    <span>Système d'exploitation</span>
                    <input type="text" value={formData.os} onChange={(event) => setFormData({ ...formData, os: event.target.value })} placeholder="Ubuntu 22.04" />
                </label>

                <label className="form-field">
                    <span>Utilisateur SSH</span>
                    <input type="text" value={formData.ssh_username} onChange={(event) => setFormData({ ...formData, ssh_username: event.target.value })} placeholder="root ou operator" />
                </label>

                <label className="form-field">
                    <span>Mot de passe SSH</span>
                    <input type="password" value={formData.ssh_password} onChange={(event) => setFormData({ ...formData, ssh_password: event.target.value })} placeholder="Mot de passe SSH" />
                </label>

                <div className="panel form-sidecard">
                    <div className="sidebar-user">
                        <div className="sidebar-user__avatar">
                            <ShieldIcon className="app-icon" />
                        </div>
                        <div>
                            <strong>Mode agent</strong>
                            <p>Recommandé pour les environnements sans accès SSH direct.</p>
                        </div>
                    </div>
                    <label className="toggle-row">
                        <input type="checkbox" checked={formData.use_agent} onChange={(event) => setFormData({ ...formData, use_agent: event.target.checked })} />
                        <span>Utiliser l'agent Python</span>
                    </label>
                </div>

                <div className="form-actions">
                    <button type="submit" disabled={loading} className="primary-button">
                        <ServerIcon className="app-icon" />
                        <span>{loading ? 'Ajout en cours...' : 'Ajouter la machine'}</span>
                    </button>
                </div>
            </form>
        </section>
    );
};

export default AddMachine;
