// Types utilisateurs
export interface User {
    id: number;
    username: string;
    role: 'admin' | 'user';
}

export interface LoginResponse {
    token: string;
    user: User;
}

// Types machines
export interface Machine {
    id: number;
    hostname: string;
    ip: string;
    os: string | null;
    ssh_username: string | null;
    ssh_password: string | null;
    use_agent: boolean;
    status: 'up' | 'down' | 'warning';
    last_check: string | null;
    created_at: string;
    last_cpu?: number;
    last_update?: string;
}

export interface MachineFormData {
    hostname: string;
    ip: string;
    os: string;
    ssh_username: string;
    ssh_password: string;
    use_agent: boolean;
}

// Types métriques
export interface Metrics {
    id: number;
    machine_id: number;
    cpu_usage: number | null;
    ram_total: number | null;
    ram_used: number | null;
    ram_free: number | null;
    disk_total: number | null;
    disk_used: number | null;
    disk_free: number | null;
    created_at: string;
}

export interface ChartDataPoint {
    time: string;
    value: number;
}

// Types alertes
export interface Alert {
    id: number;
    machine_id: number;
    type: string;
    severity: 'info' | 'warning' | 'critical';
    message: string;
    resolved: boolean;
    created_at: string;
    resolved_at: string | null;
    hostname?: string;
    ip?: string;
}

// Types statistiques
export interface MachineStats {
    status: string;
    count: number;
}

export interface AlertStats {
    severity: string;
    count: number;
}

export interface AveragesMetrics {
    avg_cpu: number | null;
    avg_ram: number | null;
    avg_disk: number | null;
}

export interface DashboardStats {
    machines: MachineStats[];
    activeAlerts: AlertStats[];
    averages: AveragesMetrics;
}

// Types WebSocket
export interface WebSocketMetrics {
    machine_id: number;
    hostname: string;
    metrics: Metrics;
    timestamp: string;
}

// Types props components
export interface LoginProps {
    onLogin: (token: string, user: User) => void;
}

export interface LayoutProps {
    children: React.ReactNode;
    user: User | null;
    onLogout: () => void;
}

export interface MachinesListProps {
    machines: Machine[];
    selectedMachine: Machine | null;
    onSelectMachine: (machine: Machine | null) => void;
    token: string;
    onRefresh: () => void;
}

export interface AddMachineProps {
    token: string;
    onMachineAdded: () => void;
}

export interface MetricsChartProps {
    metrics: Metrics[];
    type: 'cpu' | 'ram' | 'disk';
    title: string;
    color: string;
}

export interface AlertsListProps {
    token: string;
}

export interface DashboardProps {
    token: string;
}
