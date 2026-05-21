import React, { useState } from 'react';
import axios, { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import type { AxiosInstance } from 'axios';
import type { AddMachineProps, MachineFormData } from '../types';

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
        baseURL: 'http://localhost:5000/api',
        headers: { Authorization: `Bearer ${token}` }
    });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();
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
        <div>
            <h3>➕ Ajouter une nouvelle machine</h3>
            <form onSubmit={handleSubmit} style={{ maxWidth: '600px' }}>
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                        Hostname <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.hostname}
                        onChange={(e) => setFormData({...formData, hostname: e.target.value})}
                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                        placeholder="ex: serveur-web-01"
                        required
                    />
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                        Adresse IP <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.ip}
                        onChange={(e) => setFormData({...formData, ip: e.target.value})}
                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                        placeholder="192.168.1.100"
                        required
                    />
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                        Système d'exploitation
                    </label>
                    <input
                        type="text"
                        value={formData.os}
                        onChange={(e) => setFormData({...formData, os: e.target.value})}
                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                        placeholder="Ubuntu 22.04, Debian 12, etc."
                    />
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                        Utilisateur SSH
                    </label>
                    <input
                        type="text"
                        value={formData.ssh_username}
                        onChange={(e) => setFormData({...formData, ssh_username: e.target.value})}
                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                        placeholder="root ou utilisateur sudo"
                    />
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                        Mot de passe SSH
                    </label>
                    <input
                        type="password"
                        value={formData.ssh_password}
                        onChange={(e) => setFormData({...formData, ssh_password: e.target.value})}
                        style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                        placeholder="Mot de passe SSH"
                    />
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={formData.use_agent}
                            onChange={(e) => setFormData({...formData, use_agent: e.target.checked})}
                            style={{ marginRight: '10px', cursor: 'pointer' }}
                        />
                        <span>Utiliser un agent Python (recommandé pour les machines sans SSH)</span>
                    </label>
                </div>
                
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        background: '#2ecc71',
                        color: 'white',
                        padding: '12px 24px',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        width: '100%',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        opacity: loading ? 0.7 : 1
                    }}
                >
                    {loading ? 'Ajout en cours...' : 'Ajouter la machine'}
                </button>
            </form>
        </div>
    );
};

export default AddMachine;
