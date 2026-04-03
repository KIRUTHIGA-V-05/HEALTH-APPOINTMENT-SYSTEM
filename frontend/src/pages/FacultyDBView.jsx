import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { Database, RefreshCw, Download, ChevronLeft, ChevronRight, LayoutList, ShieldAlert } from 'lucide-react';

const FacultyDBView = () => {
    const [activeTable, setActiveTable] = useState('USERS');
    const [page, setPage] = useState(1);
    const limit = 10;
    const queryClient = useQueryClient();

    // Fetch authorized project tables
    const { data: tables, isLoading: isLoadingTables, refetch: refetchTables } = useQuery(['faculty-tables'],
        () => api.get('/faculty/tables').then(res => res.data)
    );

    // Fetch current table data
    const { data: viewData, isLoading, refetch: refetchData } = useQuery(['faculty-view', activeTable, page],
        () => api.get(`/faculty/view/${activeTable}?page=${page}&limit=${limit}`).then(res => res.data).catch(() => []),
        { keepPreviousData: true }
    );

    const handleRefresh = () => {
        queryClient.invalidateQueries(['faculty-tables']);
        queryClient.invalidateQueries(['faculty-view']);
        alert('Database metrics and views refreshed.');
    };

    const exportToCSV = () => {
        if (!viewData || viewData.length === 0) {
            alert("No data available to export.");
            return;
        }

        const headers = Object.keys(viewData[0]).join(',');
        const rows = viewData.map(row => {
            return Object.values(row).map(value => {
                const str = value === null ? '' : String(value);
                return `"${str.replace(/"/g, '""')}"`; // Handle quotes and commas
            }).join(',');
        }).join('\n');

        const csvContent = `${headers}\n${rows}`;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `${activeTable.toLowerCase()}_export_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <Database className="text-primary-500" /> Faculty DB Explorer
                    </h1>
                    <p className="text-slate-400">Restricted access to primary Health Appointment System schemas</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleRefresh}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all group"
                        title="Refresh Tables and Data"
                    >
                        <RefreshCw size={20} className="group-active:rotate-180 transition-transform duration-500" />
                    </button>
                    <button
                        onClick={exportToCSV}
                        disabled={!viewData || viewData.length === 0}
                        className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download size={20} /> Export CSV
                    </button>
                </div>
            </div>

            {/* Table Selection Tabs */}
            <div className="bg-dark-card border border-dark-border p-2 rounded-2xl">
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-700">
                    {isLoadingTables ? (
                        <div className="px-4 py-2 text-slate-500 text-sm italic">Loading authorized tables...</div>
                    ) : tables?.map((t) => (
                        <button
                            key={t.TABLE_NAME}
                            onClick={() => { setActiveTable(t.TABLE_NAME); setPage(1); }}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border flex flex-col items-center gap-1
                                ${activeTable === t.TABLE_NAME
                                    ? 'bg-primary-600 text-white border-primary-500 shadow-lg shadow-primary-900/20'
                                    : 'bg-dark-card text-slate-400 border-dark-border hover:border-slate-600'}
                            `}
                        >
                            <span className="flex items-center gap-2">
                                <LayoutList size={14} />
                                {t.TABLE_NAME}
                            </span>
                            <span className={`text-[9px] font-bold px-1.5 rounded uppercase tracking-tighter ${activeTable === t.TABLE_NAME ? 'bg-primary-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                                {t.NUM_ROWS} Rows
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Data Table */}
            <div className="table-container shadow-2xl min-h-[500px] flex flex-col border border-dark-border">
                <div className="p-4 bg-slate-900/40 border-b border-dark-border flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-300 font-mono text-xs">
                        <ShieldAlert size={14} className="text-amber-500" />
                        Viewing raw table: <span className="text-primary-400 font-bold">{activeTable}</span>
                    </div>
                </div>

                <div className="flex-1 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-800 text-slate-400 text-[10px] uppercase tracking-widest font-bold sticky top-0">
                            <tr>
                                {viewData && viewData.length > 0 ? Object.keys(viewData[0]).map(col => (
                                    <th key={col} className="px-6 py-4 border-b border-dark-border">{col}</th>
                                )) : <th className="px-6 py-4 border-b border-dark-border">No Columns</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dark-border text-sm">
                            {isLoading ? (
                                <tr><td colSpan="100" className="text-center py-20 text-slate-500">Executing relational scan on Oracle cluster...</td></tr>
                            ) : viewData?.length > 0 ? viewData.map((row, i) => (
                                <tr key={i} className="hover:bg-slate-800/30 transition-colors font-mono">
                                    {Object.values(row).map((val, j) => (
                                        <td key={j} className="px-6 py-3 text-slate-300 border-b border-dark-border/30">
                                            {val === null ? <span className="text-slate-700 italic">null</span> : String(val)}
                                        </td>
                                    ))}
                                </tr>
                            )) : (
                                <tr><td colSpan="100" className="text-center py-20 text-slate-600 italic">Table is currently empty or unauthorized.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-dark-border flex items-center justify-between bg-slate-900/50">
                    <div className="text-sm text-slate-500 flex items-center gap-2">
                        <span>Page {page}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                        <span className="text-xs italic text-slate-600">Row limit: {limit}</span>
                    </div>
                    <div className="flex gap-2">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(p => p - 1)}
                            className="p-2 border border-dark-border rounded-lg disabled:opacity-20 hover:bg-slate-800 transition-colors"
                        >
                            <ChevronLeft size={20} className="text-white" />
                        </button>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            disabled={!viewData || viewData.length < limit}
                            className="p-2 border border-dark-border rounded-lg disabled:opacity-20 hover:bg-slate-800 transition-colors"
                        >
                            <ChevronRight size={20} className="text-white" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FacultyDBView;
