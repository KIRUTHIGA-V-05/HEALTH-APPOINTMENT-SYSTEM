import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { Plus, Search, User, Phone, Calendar, Pencil, Trash2, X } from 'lucide-react';

const Patients = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState(null);
    const [formData, setFormData] = useState({
        first_name: '', mid_name: '', last_name: '',
        dob: '', phone: ''
    });
    const [errors, setErrors] = useState({});

    const queryClient = useQueryClient();

    const { data: users, isLoading } = useQuery(['users'], () => api.get('/users/').then(res => res.data));

    const saveMutation = useMutation((patient) => {
        // Prepare payload correctly
        // POST & PUT: first_name, mid_name, last_name, dob, phone
        const payload = patient;

        console.log("Saving Patient:", {
            mode: editingPatient ? "UPDATE" : "CREATE",
            payload,
            original: patient
        });

        return editingPatient
            ? api.put(`/users/${editingPatient.USER_ID}`, payload)
            : api.post('/users/', payload);
    }, {
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            closeModal();
            alert(editingPatient ? "Patient updated successfully!" : "Patient added successfully!");
        },
        onError: (err) => {
            const msg = err.response?.data?.detail || err.message;
            alert(`Failed to save patient: ${msg}`);
        }
    });

    const deleteMutation = useMutation((id) => api.delete(`/users/${id}`), {
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            alert("Patient record deleted.");
        },
        onError: (err) => alert("Delete failed: " + (err.response?.data?.detail || err.message))
    });

    const openModal = (patient = null) => {
        if (patient) {
            setEditingPatient(patient);
            // Format date for input[type="date"]
            const formattedDate = patient.DOB ? new Date(patient.DOB).toISOString().split('T')[0] : '';
            // Handle multiple phones by taking the first one
            const phoneStr = patient.PHONES || '';
            const firstPhone = phoneStr.split(',')[0].trim();

            setFormData({
                first_name: patient.FIRST_NAME,
                mid_name: patient.MID_NAME || '',
                last_name: patient.LAST_NAME,
                dob: formattedDate,
                phone: firstPhone
            });
        } else {
            setEditingPatient(null);
            setFormData({ first_name: '', mid_name: '', last_name: '', dob: '', phone: '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingPatient(null);
        setFormData({ first_name: '', mid_name: '', last_name: '', dob: '', phone: '' });
        setErrors({});
    };

    const validateForm = () => {
        const newErrors = {};
        const nameRegex = /^[A-Za-z]+$/;

        if (!formData.first_name || formData.first_name.trim().length < 2 || !nameRegex.test(formData.first_name.trim())) {
            newErrors.first_name = "Min 2 letters, alphabets only";
        }
        if (!formData.last_name || formData.last_name.trim().length < 2 || !nameRegex.test(formData.last_name.trim())) {
            newErrors.last_name = "Min 2 letters, alphabets only";
        }

        if (!formData.dob) {
            newErrors.dob = "DOB is required";
        } else {
            const dobDate = new Date(formData.dob);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const minDate = new Date('1900-01-01');
            minDate.setHours(0, 0, 0, 0);

            if (dobDate >= today) {
                newErrors.dob = "DOB cannot be today or future";
            } else if (dobDate < minDate) {
                newErrors.dob = "DOB cannot be before 1900";
            }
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

    const handleDelete = (id, name) => {
        if (window.confirm(`Are you sure you want to delete patient ${name}?`)) {
            deleteMutation.mutate(id);
        }
    };



    const filteredUsers = users?.filter(u =>
        `${u.FIRST_NAME} ${u.LAST_NAME}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-widest uppercase">USERS</h1>
                    <p className="text-slate-400">Manage patient records and clinical information</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} /> Add New Patient
                </button>
            </div>

            <div className="flex items-center gap-4 bg-dark-card border border-dark-border p-4 rounded-xl">
                <Search size={20} className="text-slate-500" />
                <input
                    type="text"
                    placeholder="Search by NAME..."
                    className="bg-transparent border-none outline-none text-white w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="table-container shadow-2xl">
                <table className="w-full text-left">
                    <thead className="bg-slate-800 text-slate-400 text-sm uppercase">
                        <tr>
                            <th className="px-6 py-4">USER_ID</th>
                            <th className="px-6 py-4">NAME</th>
                            <th className="px-6 py-4">DOB</th>
                            <th className="px-6 py-4">AGE</th>
                            <th className="px-6 py-4">PHONE_NO</th>
                            <th className="px-6 py-4 text-center">ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                        {isLoading ? (
                            <tr><td colSpan="5" className="text-center py-8">Loading patients...</td></tr>
                        ) : filteredUsers?.map((u) => (
                            <tr key={u.USER_ID} className="hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4 text-sm font-mono text-primary-500">{u.USER_ID}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary-900/50 flex items-center justify-center text-primary-400">
                                            <User size={16} />
                                        </div>
                                        <span className="font-medium text-white">{u.FIRST_NAME} {u.MID_NAME} {u.LAST_NAME}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-slate-400 text-sm whitespace-nowrap">
                                    {new Date(u.DOB).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col">
                                        <span className="text-primary-400 font-bold text-sm">{u.AGE}</span>
                                        <span className="text-[10px] text-slate-500 italic">(derived)</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                                        <Phone size={14} className="text-primary-500/50" />
                                        <span>{u.PHONES || 'No Phone'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => openModal(u)}
                                            className="text-slate-400 hover:text-blue-400 transition-colors"
                                            title="Edit"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(u.USER_ID, `${u.FIRST_NAME} ${u.LAST_NAME}`)}
                                            className="text-slate-400 hover:text-red-400 transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-card border border-dark-border p-8 rounded-2xl w-full max-w-md shadow-2xl relative">
                        <button
                            onClick={closeModal}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <X size={24} />
                        </button>

                        <h2 className="text-2xl font-bold text-white mb-6">
                            {editingPatient ? 'Edit Patient Record' : 'Add New Patient'}
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">FIRST_NAME</label>
                                    <input
                                        className={`input-field w-full ${errors.first_name ? 'border-red-500' : ''}`}
                                        value={formData.first_name}
                                        placeholder="FIRST_NAME"
                                        onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                                    />
                                    {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">LAST_NAME</label>
                                    <input
                                        className={`input-field w-full ${errors.last_name ? 'border-red-500' : ''}`}
                                        value={formData.last_name}
                                        placeholder="LAST_NAME"
                                        onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                                    />
                                    {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">MID_NAME</label>
                                <input
                                    className="input-field w-full"
                                    value={formData.mid_name}
                                    placeholder="MID_NAME"
                                    onChange={e => setFormData({ ...formData, mid_name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">DOB</label>
                                    <input
                                        type="date"
                                        className={`input-field w-full ${errors.dob ? 'border-red-500' : ''}`}
                                        value={formData.dob}
                                        onChange={e => setFormData({ ...formData, dob: e.target.value })}
                                    />
                                    {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">PHONE_NO</label>
                                    <input
                                        className={`input-field w-full ${errors.phone ? 'border-red-500' : ''}`}
                                        value={formData.phone}
                                        placeholder="PHONE_NO"
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={handleSave}
                                disabled={saveMutation.isLoading}
                                className="btn-primary flex-1"
                            >
                                {saveMutation.isLoading ? 'Saving...' : editingPatient ? 'Update Patient' : 'Save Patient'}
                            </button>
                            <button
                                onClick={closeModal}
                                className="bg-slate-700 hover:bg-slate-600 text-white flex-1 rounded-lg py-2"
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

export default Patients;
