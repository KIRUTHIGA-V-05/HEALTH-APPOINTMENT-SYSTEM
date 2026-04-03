import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { ClipboardCheck, FileText, Send, Pencil, Trash2, Search, Calendar, User, Stethoscope, Clock, ShieldCheck } from 'lucide-react';

const Diagnosis = () => {
    const [diag, setDiag] = useState({ appointment_id: '', staff_id: '', user_id: '', description: '', report: '' });
    const [isEditing, setIsEditing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [errors, setErrors] = useState({});

    const handleReportBlur = () => {
        if (diag.report && diag.report.trim() && !diag.report.toLowerCase().endsWith('.pdf')) {
            setDiag({ ...diag, report: `${diag.report.trim()}.pdf` });
            setErrors((prev) => ({ ...prev, report: undefined }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!diag.appointment_id) {
            newErrors.appointment_id = "An appointment must be selected";
        }

        if (!diag.description || diag.description.trim().length < 10) {
            newErrors.description = "Description must be at least 10 characters long";
        }

        if (diag.report && diag.report.trim()) {
            if (!diag.report.toLowerCase().endsWith('.pdf')) {
                newErrors.report = "Report filename must end with .pdf";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            submitMutation.mutate(diag);
        }
    };

    const queryClient = useQueryClient();

    // Fetch all existing diagnoses
    const { data: allDiagnosis, isLoading: isLoadingAll, isError: isErrorAll, error: errorDetails, refetch } = useQuery(['diagnosis'], () =>
        api.get('/diagnosis/').then(res => {
            console.log("DIAGNOSIS API SUCCESS:", res.data);
            return Array.isArray(res.data) ? res.data : [];
        }),
        {
            refetchOnMount: true,
            staleTime: 0,
            onError: (err) => console.error("DIAGNOSIS API FAILURE:", err)
        }
    );

    // Fetch appointments for the selection dropdown
    const { data: appointments } = useQuery(['appointments'], () => api.get('/appointments/').then(res => res.data));

    const submitMutation = useMutation((d) =>
        isEditing
            ? api.put(`/diagnosis/${Number(d.appointment_id)}/${Number(d.staff_id)}/${Number(d.user_id)}`, d)
            : api.post('/diagnosis/', d),
        {
            onSuccess: () => {
                alert(`Diagnosis record ${isEditing ? 'updated' : 'saved'} successfully!`);
                queryClient.invalidateQueries(['diagnosis']);
                refetch();
                resetForm();
            },
            onError: (err) => {
                console.error("DIAGNOSIS SAVE/UPDATE FAILURE:", err);
                alert("Failed to save diagnosis: " + (err.response?.data?.detail || err.message));
            }
        });

    const deleteMutation = useMutation(({ aid, sid, uid }) =>
        api.delete(`/diagnosis/${Number(aid)}/${Number(sid)}/${Number(uid)}`), {
        onSuccess: () => {
            queryClient.invalidateQueries(['diagnosis']);
            refetch();
            alert('Diagnosis deleted successfully.');
        },
        onError: (err) => {
            console.error("DIAGNOSIS DELETE FAILURE:", err);
            alert("Failed to delete diagnosis: " + (err.response?.data?.detail || err.message));
        }
    });

    const handleApptChange = (id) => {
        const appt = appointments?.find(a => a.APPOINTMENT_ID == id);
        if (appt) {
            setDiag({ ...diag, appointment_id: id, staff_id: appt.STAFF_ID, user_id: appt.USER_ID });
        }
    };

    const handleEdit = (record) => {
        setDiag({
            appointment_id: record.APPOINTMENT_ID,
            staff_id: record.STAFF_ID,
            user_id: record.USER_ID,
            description: record.DESCRIPTION,
            report: record.REPORT || ''
        });
        setIsEditing(true);
        window.scrollTo({ top: 400, behavior: 'smooth' }); // Scroll to the form
    };

    const handleDelete = (record) => {
        if (window.confirm(`Are you sure you want to delete this diagnosis record for ${record.PATIENT_NAME}?`)) {
            deleteMutation.mutate({
                aid: record.APPOINTMENT_ID,
                sid: record.STAFF_ID,
                uid: record.USER_ID
            });
        }
    };

    const resetForm = () => {
        setDiag({ appointment_id: '', staff_id: '', user_id: '', description: '', report: '' });
        setIsEditing(false);
        setErrors({});
    };

    const diagnosisList = Array.isArray(allDiagnosis) ? allDiagnosis : [];

    const filteredDiagnosis = diagnosisList.filter(d => {
        const nameMatch = (d.PATIENT_NAME || '').toLowerCase().includes(searchTerm.toLowerCase());
        const descMatch = (d.DESCRIPTION || '').toLowerCase().includes(searchTerm.toLowerCase());
        const staffMatch = (d.STAFF_NAME || '').toLowerCase().includes(searchTerm.toLowerCase());
        return nameMatch || descMatch || staffMatch;
    });

    return (
        <div className="space-y-10">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white tracking-widest uppercase">DIAGNOSIS</h1>
                <p className="text-slate-400">Review, search, and document clinical findings</p>
            </div>

            {/* List View */}
            <div className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden shadow-xl">
                <div className="p-6 border-b border-dark-border flex flex-col md:flex-row justify-between items-center gap-4">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="text-emerald-500" size={24} />
                        Recent Diagnosis Records
                    </h2>
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search records..."
                            className="input-field w-full pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {isLoadingAll ? (
                        <div className="py-20 text-center text-slate-500">Loading records...</div>
                    ) : isErrorAll ? (
                        <div className="py-20 text-center text-red-500 font-bold bg-red-500/10 m-4 rounded-xl">
                            Failed to fetch records. Please try again.
                            <div className="text-xs font-normal mt-2 opacity-70">{errorDetails?.message}</div>
                        </div>
                    ) : filteredDiagnosis?.length > 0 ? (
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="text-slate-500 border-b border-dark-border bg-slate-900/40">
                                    <th className="px-6 py-4 font-semibold uppercase tracking-wider text-[11px]">APPOINTMENT_ID</th>
                                    <th className="px-6 py-4 font-semibold uppercase tracking-wider text-[11px]">USER_ID</th>
                                    <th className="px-6 py-4 font-semibold uppercase tracking-wider text-[11px]">STAFF_ID</th>
                                    <th className="px-6 py-4 font-semibold uppercase tracking-wider text-[11px]">DESCRIPTION</th>
                                    <th className="px-6 py-4 font-semibold uppercase tracking-wider text-[11px]">REPORT</th>
                                    <th className="px-6 py-4 font-semibold uppercase tracking-wider text-[11px] text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dark-border/50">
                                {filteredDiagnosis.map((record) => (
                                    <tr key={`${record.APPOINTMENT_ID}-${record.STAFF_ID}-${record.USER_ID}`} className="hover:bg-slate-800/20 transition-colors">
                                        <td className="px-6 py-4 text-sm font-mono text-primary-500">#{record.APPOINTMENT_ID}</td>
                                        <td className="px-6 py-4 text-white font-medium">{record.USER_ID}</td>
                                        <td className="px-6 py-4 text-slate-300">{record.STAFF_ID}</td>
                                        <td className="px-6 py-4">
                                            <div className="text-slate-400 line-clamp-2 max-w-xs">{record.DESCRIPTION}</div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-400 italic">
                                            {record.REPORT || 'No report attached'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(record)}
                                                    className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                                                >
                                                    <Pencil size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(record)}
                                                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="py-20 text-center text-slate-500 italic">No diagnosis records found.</div>
                    )}
                </div>
            </div>

            {/* Form Section */}
            <div className="max-w-2xl mx-auto">
                <div className="bg-dark-card border border-dark-border p-8 rounded-2xl space-y-6 shadow-xl relative overflow-hidden">
                    {/* Decorative Background Element */}
                    <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary-600/5 rounded-full blur-3xl" />

                    <div className="relative z-10">
                        <h2 className="text-2xl font-bold text-white mb-2">
                            {isEditing ? 'Update Diagnosis' : 'Create Diagnosis'}
                        </h2>
                        <p className="text-slate-400 text-sm mb-6">
                            {isEditing ? 'Modify existing clinical findings and documentation' : 'Document consultation results and medical findings'}
                        </p>

                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">APPOINTMENT_ID</label>
                                    {isEditing ? (
                                        <div className="input-field bg-slate-800/50 text-slate-400 flex items-center gap-2">
                                            <Clock size={16} /> #{diag.appointment_id}
                                        </div>
                                    ) : (
                                        <>
                                            <select
                                                className={`input-field w-full ${errors.appointment_id ? 'border-red-500' : ''}`}
                                                value={diag.appointment_id}
                                                onChange={e => handleApptChange(e.target.value)}
                                            >
                                                <option value="">APPOINTMENT_ID</option>
                                                {appointments?.map(a => (
                                                    <option key={a.APPOINTMENT_ID} value={a.APPOINTMENT_ID}>
                                                        {a.APPOINTMENT_ID}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.appointment_id && <p className="text-red-500 text-xs mt-1">{errors.appointment_id}</p>}
                                        </>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">USER_ID</label>
                                    <div className="flex items-center gap-2 input-field bg-slate-800/50 text-slate-400">
                                        <User size={16} /> {diag.user_id || '---'}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">STAFF_ID</label>
                                    <div className="flex items-center gap-2 input-field bg-slate-800/50 text-slate-400">
                                        <Stethoscope size={16} /> {diag.staff_id || '---'}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">DESCRIPTION</label>
                                <textarea
                                    className={`input-field w-full h-32 resize-none ${errors.description ? 'border-red-500' : ''}`}
                                    placeholder="Enter detailed diagnosis notes..."
                                    value={diag.description}
                                    onChange={e => setDiag({ ...diag, description: e.target.value })}
                                />
                                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">REPORT</label>
                                <div className="relative">
                                    <FileText className="absolute left-3 top-2.5 text-slate-500" size={18} />
                                    <input
                                        className={`input-field w-full pl-10 ${errors.report ? 'border-red-500' : ''}`}
                                        placeholder="e.g. medical_report_101.pdf"
                                        value={diag.report}
                                        onChange={e => setDiag({ ...diag, report: e.target.value })}
                                        onBlur={handleReportBlur}
                                    />
                                </div>
                                {errors.report && <p className="text-red-500 text-xs mt-1">{errors.report}</p>}
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={handleSubmit}
                                    disabled={submitMutation.isLoading}
                                    className="flex-1 btn-primary py-3 flex items-center justify-center gap-2 text-lg font-bold"
                                >
                                    {submitMutation.isLoading ? 'Processing...' : isEditing ? 'Update Record' : 'Save Diagnosis Record'}
                                    {!submitMutation.isLoading && <ClipboardCheck size={20} />}
                                </button>
                                {isEditing && (
                                    <button
                                        onClick={resetForm}
                                        className="px-6 bg-slate-700 hover:bg-slate-600 text-white rounded-xl transition-all font-bold"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Diagnosis;
