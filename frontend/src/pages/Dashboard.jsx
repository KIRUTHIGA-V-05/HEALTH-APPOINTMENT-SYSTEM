import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api';
import {
    Users,
    Calendar,
    User,
    Activity,
    ArrowUpRight,
    TrendingUp
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

const KPICard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-dark-card border border-dark-border p-6 rounded-2xl">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-slate-400 text-sm font-medium">{title}</p>
                <h3 className="text-3xl font-bold text-white mt-1">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon size={24} className="text-white" />
            </div>
        </div>
        <div className="mt-4 flex items-center gap-1 text-emerald-400 text-sm">
            <ArrowUpRight size={16} />
            <span>12% from last month</span>
        </div>
    </div>
);

const Dashboard = () => {
    // Mock data for the chart (in a real app, fetch from backend)
    const chartData = [
        { name: 'Mon', visits: 4 },
        { name: 'Tue', visits: 7 },
        { name: 'Wed', visits: 5 },
        { name: 'Thu', visits: 9 },
        { name: 'Fri', visits: 12 },
        { name: 'Sat', visits: 3 },
        { name: 'Sun', visits: 2 },
    ];

    const { data: stats } = useQuery(['dashboard-stats'], async () => {
        // These would be combined into a single endpoint in a real app
        const patients = await api.get('/users/');
        const staff = await api.get('/staff/');
        const appts = await api.get('/appointments/');
        const programs = await api.get('/programs/');

        return {
            totalPatients: patients.data.length,
            totalStaff: staff.data.length,
            todayAppts: appts.data.length, // Placeholder logic
            activePrograms: programs.data.length
        };
    }, {
        initialData: { totalPatients: 0, totalStaff: 0, todayAppts: 0, activePrograms: 0 }
    });

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white tracking-widest uppercase">DASHBOARD</h1>
                <p className="text-slate-400 mt-1">Health Information System Administration</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard title="USERS" value={stats.totalPatients} icon={User} color="bg-blue-600" />
                <KPICard title="APPOINTMENTS" value={stats.todayAppts} icon={Calendar} color="bg-purple-600" />
                <KPICard title="HEALTH_STAFF" value={stats.totalStaff} icon={Users} color="bg-emerald-600" />
                <KPICard title="WELLNESS_PROGRAM" value={stats.activePrograms} icon={Activity} color="bg-orange-600" />
            </div>

            <div className="bg-dark-card border border-dark-border p-8 rounded-2xl">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <TrendingUp className="text-primary-500" />
                            Appointment Trends
                        </h2>
                        <p className="text-slate-400 text-sm">Weekly patient visit frequency</p>
                    </div>
                </div>

                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                                itemStyle={{ color: '#f8fafc' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="visits"
                                stroke="#3b82f6"
                                fillOpacity={1}
                                fill="url(#colorVisits)"
                                strokeWidth={3}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
