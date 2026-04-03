import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { Plus, User, BadgeCheck, Stethoscope, HeartHandshake, Pencil, Trash2, X, Phone, Search } from 'lucide-react';

const Staff = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);
    const [formData, setFormData] = useState({
        name: '', role: 'Doctor', salary: '',
        phone: ''
    });
    const [errors, setErrors] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

    const queryClient = useQueryClient();

    const { data: staff, isLoading } = useQuery(['staff'], () => api.get('/staff/').then(res => res.data));

    const filteredStaff = staff?.filter(s => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        return (
            (s.NAME && s.NAME.toLowerCase().includes(q)) ||
            (s.ROLE && s.ROLE.toLowerCase().includes(q)) ||
            (s.SPECIALISATION && s.SPECIALISATION.toLowerCase().includes(q)) ||
            (s.THERAPY_TYPE && s.THERAPY_TYPE.toLowerCase().includes(q))
        );
    });

    const saveMutation = useMutation((s) =>
        editingStaff
            ? api.put(`/staff/${editingStaff.STAFF_ID}`, s)
            : api.post('/staff/', s),
        {
            onSuccess: () => {
                queryClient.invalidateQueries(['staff']);
                closeModal();
                alert(editingStaff ? "Staff record updated" : "New staff member added");
            },
            onError: (err) => alert("Failed to save: " + (err.response?.data?.detail || err.message))
        });

    const deleteMutation = useMutation((id) => api.delete(`/staff/${id}`), {
        onSuccess: () => {
            queryClient.invalidateQueries(['staff']);
            alert("Staff record deleted");
        },
        onError: (err) => alert("Delete failed: " + (err.response?.data?.detail || err.message))
    });

    const openModal = (staffMember = null) => {
        if (staffMember) {
            setEditingStaff(staffMember);
            const phoneStr = staffMember.PHONES || '';
            const firstPhone = phoneStr.split(',')[0].trim();
            setFormData({
                name: staffMember.NAME,
                role: staffMember.ROLE,
                salary: staffMember.SALARY,
                phone: firstPhone
            });
        } else {
            setEditingStaff(null);
            setFormData({ name: '', role: 'Doctor', salary: 0, phone: '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingStaff(null);
        setFormData({ name: '', role: 'Doctor', salary: 0, phone: '' });
        setErrors({});
    };

    const handleDelete = (id, name) => {
        if (window.confirm(`Are you sure you want to delete ${name}?`)) {
            deleteMutation.mutate(id);
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name || formData.name.trim().length < 2) {
            newErrors.name = "Min 2 characters required";
        }

        if (formData.salary <= 0) {
            newErrors.salary = "Salary must be a positive number";
        } else if (formData.salary > 10000000) {
            newErrors.salary = "Salary max 10,000,000";
        }

        const phoneRegex = /^[0-9]{10}$/;
        if (formData.phone && !phoneRegex.test(formData.phone)) {
            newErrors.phone = "Must be exactly 10 digits";
        } else if (!formData.phone) {
            newErrors.phone = "Phone is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (validateForm()) {
            saveMutation.mutate(formData);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-widest uppercase">HEALTH_STAFF</h1>
                    <p className="text-slate-400">Manage medical professionals and clinical staff</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} /> Add New Staff
                </button>
            </div>

            <div className="relative w-full max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-slate-500" />
                </div>
                <input
                    type="text"
                    className="input-field w-full pl-10 pr-10 h-11 bg-slate-800/50"
                    placeholder="Search staff by name, role, specialization..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                    <button
                        onClick={() => setSearchTerm('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-white transition-colors"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            <div className="table-container shadow-2xl">
                <table className="w-full text-left">
                    <thead className="bg-slate-800 text-slate-400 text-sm uppercase">
                        <tr>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider">STAFF_ID</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider">NAME</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider">ROLE</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-right">SALARY</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider">PHONE_NO</th>
                            <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-center">ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                        {isLoading ? (
                            <tr><td colSpan="6" className="text-center py-8 italic text-slate-500">Loading clinical staff...</td></tr>
                        ) : filteredStaff?.length > 0 ? filteredStaff.map((s) => (
                            <tr key={s.STAFF_ID} className="hover:bg-slate-800/50 transition-colors group">
                                <td className="px-6 py-4 text-sm font-mono text-primary-500">{s.STAFF_ID}</td>
                                <td className="px-6 py-4 text-white font-medium">{s.NAME}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit
                    ${s.ROLE === 'Doctor' ? 'bg-blue-900/30 text-blue-400 border border-blue-500/20' : 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/20'}
                  `}>
                                        {s.ROLE === 'Doctor' ? <Stethoscope size={14} /> : <HeartHandshake size={14} />}
                                        {s.ROLE}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-400 font-mono text-right text-sm">
                                    ${s.SALARY.toLocaleString()}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                                        <Phone size={14} className="text-primary-500/50" />
                                        <span>{s.PHONES || 'No Contact'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-3">
                                        <button
                                            onClick={() => openModal(s)}
                                            className="text-slate-500 hover:text-blue-400 transition-colors p-2 hover:bg-blue-400/10 rounded-lg"
                                            title="Edit"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(s.STAFF_ID, s.NAME)}
                                            className="text-slate-500 hover:text-red-400 transition-colors p-2 hover:bg-red-400/10 rounded-lg"
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="6" className="text-center py-8 italic text-slate-500">No results found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-card border border-dark-border p-8 rounded-2xl w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in duration-200">
                        <button
                            onClick={closeModal}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <h2 className="text-2xl font-bold text-white mb-6">
                            {editingStaff ? 'Update Practitioner' : 'Onboard New Staff'}
                        </h2>

                        <div className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block tracking-wider">NAME</label>
                                <input
                                    className={`input-field w-full h-11 ${errors.name ? 'border-red-500' : ''}`}
                                    value={formData.name}
                                    placeholder="NAME"
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block tracking-wider">ROLE</label>
                                    <select
                                        className="input-field w-full h-11 appearance-none"
                                        value={formData.role}
                                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                                    >
                                        <option value="Doctor">Doctor</option>
                                        <option value="Counselor">Counselor</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block tracking-wider">SALARY</label>
                                    <input
                                        type="number"
                                        className={`input-field w-full h-11 ${errors.salary ? 'border-red-500' : ''}`}
                                        value={formData.salary || ''}
                                        placeholder="SALARY"
                                        onChange={e => setFormData({ ...formData, salary: e.target.value === '' ? '' : Number(e.target.value) })}
                                    />
                                    {errors.salary && <p className="text-red-500 text-xs mt-1">{errors.salary}</p>}
                                </div>
                            </div>

                            <div className="border-transparent focus-within:border-transparent">
                                <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block tracking-wider font-mono">PHONE_NO</label>
                                <input
                                    className={`input-field w-full h-11 ${errors.phone ? 'border-red-500' : ''}`}
                                    value={formData.phone}
                                    placeholder="PHONE_NO"
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                />
                                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={handleSave}
                                disabled={saveMutation.isLoading}
                                className="btn-primary flex-1 py-3 font-bold"
                            >
                                {saveMutation.isLoading ? 'Saving...' : editingStaff ? 'Apply Changes' : 'Confirm Registration'}
                            </button>
                            <button
                                onClick={closeModal}
                                className="bg-slate-800 hover:bg-slate-700 text-slate-400 flex-1 rounded-xl py-3 font-bold transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Staff;
