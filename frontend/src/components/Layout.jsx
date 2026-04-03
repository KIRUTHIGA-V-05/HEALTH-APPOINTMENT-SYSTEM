import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    User,
    Calendar,
    Activity,
    ClipboardList,
    Database,
    HeartPulse
} from 'lucide-react';

const Sidebar = () => {
    const links = [
        { name: 'DASHBOARD', path: '/', icon: LayoutDashboard },
        { name: 'USERS', path: '/patients', icon: User },
        { name: 'HEALTH_STAFF', path: '/staff', icon: Users },
        { name: 'APPOINTMENTS', path: '/appointments', icon: Calendar },
        { name: 'WELLNESS_PROGRAM', path: '/programs', icon: Activity },
        { name: 'DIAGNOSIS', path: '/diagnosis', icon: ClipboardList },
        { name: 'FACULTY_DB', path: '/faculty', icon: Database },
    ];

    return (
        <div className="w-64 h-screen bg-dark-card border-r border-dark-border flex flex-col fixed left-0 top-0">
            <div className="p-6 flex items-center gap-3">
                <div className="p-2 bg-primary-600 rounded-lg">
                    <HeartPulse size={24} className="text-white" />
                </div>
                <h1 className="text-xl font-bold text-white uppercase tracking-wider">HealthSys</h1>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
                {links.map((link) => (
                    <NavLink
                        key={link.name}
                        to={link.path}
                        className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              ${isActive
                                ? 'bg-primary-600/10 text-primary-400 border border-primary-600/20'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
            `}
                    >
                        <link.icon size={20} />
                        <span className="font-medium">{link.name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-6 border-t border-dark-border">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white">
                        AD
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white leading-none">Admin User</p>
                        <p className="text-xs text-slate-500 mt-1">Administrator</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Layout = () => {
    return (
        <div className="ml-64 min-h-screen">
            <Sidebar />
            <main className="p-8 max-w-7xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
