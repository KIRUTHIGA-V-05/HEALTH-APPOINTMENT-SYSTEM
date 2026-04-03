import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { Plus, Calendar, Clock, User, UserCog, Trash2, AlertCircle, Pencil, Search, X } from 'lucide-react';

const Appointments = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newAppt, setNewAppt] = useState({ user_id: '', staff_id: '', date: '', time: '' });
    const [deleteId, setDeleteId] = useState(null);
    const [editingAppointment, setEditingAppointment] = useState(null);
    const [errors, setErrors] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

    const openEditModal = (appt) => {
        setEditingAppointment(appt.APPOINTMENT_ID);
        const dateStr = appt.DATE; // Already YYYY-MM-DD from backend

        const timeStr = appt.TIME; // Already formatted as HH24:MI from backend

        setNewAppt({
            user_id: appt.USER_ID,
            staff_id: appt.STAFF_ID,
            date: dateStr,
            time: timeStr
        });
        setIsModalOpen(true);
    };

    const handleTimeChange = (e) => {
        let val = e.target.value.replace(/[^0-9:]/g, '');
        if (val.length === 2 && newAppt.time.length < 2 && !val.includes(':')) {
            val += ':';
        }
        setNewAppt({ ...newAppt, time: val });
    };

    const handleTimeBlur = (e) => {
        let val = e.target.value;
        if (!val) return;

        if (!val.includes(':') && val.length > 2) {
            val = val.substring(0, 2) + ':' + val.substring(2);
        }

        const parts = val.split(':');
        if (parts.length >= 2) {
            let h = parseInt(parts[0] || '0', 10);
            let m = parseInt(parts[1] || '0', 10);

            let overflowed = false;
            if (m >= 60) {
                h += Math.floor(m / 60);
                m = m % 60;
                overflowed = true;
            }

            if (overflowed && h === 24) {
                h = 0;
            }

            const formattedTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            setNewAppt((prev) => ({ ...prev, time: formattedTime }));

            if (errors.time) {
                if (h >= 0 && h < 24 && m >= 0 && m < 60) {
                    setErrors((prev) => ({ ...prev, time: undefined }));
                }
            }
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!newAppt.user_id) newErrors.user_id = "USER_ID is required";
        if (!newAppt.staff_id) newErrors.staff_id = "STAFF_ID is required";

        if (!newAppt.date) {
            newErrors.date = "Date is required";
        } else {
            const apptDate = new Date(newAppt.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (apptDate < today) {
                newErrors.date = "Date cannot be in the past";
            }
        }

        if (!newAppt.time) {
            newErrors.time = "Time is required";
        } else {
            const timeParts = newAppt.time.split(':');
            if (timeParts.length !== 2) {
                newErrors.time = "Format must be HH:MM";
            } else {
                const h = parseInt(timeParts[0], 10);
                const m = parseInt(timeParts[1], 10);
                if (isNaN(h) || isNaN(m)) {
                    newErrors.time = "Invalid format";
                } else if (h >= 24 || h < 0) {
                    newErrors.time = "Hour must be 0-23";
                } else if (m < 0 || m > 59) {
                    newErrors.time = "Minutes must be 0-59";
                }
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleBook = () => {
        if (validateForm()) {
            if (editingAppointment) {
                putMutation.mutate({ id: editingAppointment, data: newAppt });
            } else {
                bookMutation.mutate(newAppt);
            }
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingAppointment(null);
        setNewAppt({ user_id: '', staff_id: '', date: '', time: '' });
        setErrors({});
    };

    const queryClient = useQueryClient();

    // Fetch appointments with joined names
    const { data: appointments, isLoading } = useQuery(['appointments'], () => api.get('/appointments/').then(res => res.data));

    const filteredAppointments = appointments?.filter(appt => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();

        let dateStr = '';
        if (appt.DATE) {
            dateStr = new Date(appt.DATE).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toLowerCase();
        }

        return (
            (appt.PATIENT_NAME && appt.PATIENT_NAME.toLowerCase().includes(q)) ||
            (appt.STAFF_NAME && appt.STAFF_NAME.toLowerCase().includes(q)) ||
            (dateStr.includes(q))
        );
    });

    // For booking form dropdowns
    const { data: patients } = useQuery(['users'], () => api.get('/users/').then(res => res.data));
    const { data: staff } = useQuery(['staff'], () => api.get('/staff/').then(res => res.data));

    const bookMutation = useMutation((appt) => api.post('/appointments/', appt), {
        onSuccess: () => {
            queryClient.invalidateQueries(['appointments']);
            closeModal();
        },
        onError: (err) => {
            alert("Booking failed: " + (err.response?.data?.detail || err.message));
        }
    });

    const putMutation = useMutation(({ id, data }) => api.put(`/appointments/${id}`, data), {
        onSuccess: () => {
            queryClient.invalidateQueries(['appointments']);
            closeModal();
            alert("Appointment updated successfully");
        },
        onError: (err) => {
            alert("Update failed: " + (err.response?.data?.detail || err.message));
        }
    });

    const deleteMutation = useMutation((id) => api.delete(`/appointments/${id}`), {
        onSuccess: () => {
            queryClient.invalidateQueries(['appointments']);
            setDeleteId(null);
        },
        onError: (err) => {
            alert("Cancellation failed: " + (err.response?.data?.detail || err.message));
        }
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-widest uppercase">APPOINTMENTS</h1>
                    <p className="text-slate-400">Schedule and manage medical consultations</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} /> Book Appointment
                </button>
            </div>

            {/* Search Bar */}
            <div className="relative w-full max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-slate-500" />
                </div>
                <input
                    type="text"
                    className="input-field w-full pl-10 pr-10 h-11 bg-slate-800/50"
                    placeholder="Search by patient, staff, or date..."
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
                            <th className="px-6 py-4">APPOINTMENT_ID</th>
                            <th className="px-6 py-4">USER_ID</th>
                            <th className="px-6 py-4">STAFF_ID</th>
                            <th className="px-6 py-4">DATE</th>
                            <th className="px-6 py-4">TIME</th>
                            <th className="px-6 py-4 text-center">ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                        {isLoading ? (
                            <tr><td colSpan="6" className="text-center py-8 italic text-slate-500">Retrieving clinical schedules...</td></tr>
                        ) : filteredAppointments?.length > 0 ? filteredAppointments.map((appt) => (
                            <tr key={appt.APPOINTMENT_ID} className="hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4 text-sm font-mono text-primary-500">{appt.APPOINTMENT_ID}</td>
                                <td className="px-6 py-4 text-white font-medium">{appt.USER_ID}</td>
                                <td className="px-6 py-4 text-slate-400">{appt.STAFF_ID}</td>
                                <td className="px-6 py-4 text-slate-400 text-sm">
                                    {new Date(appt.DATE).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </td>
                                <td className="px-6 py-4 text-slate-400 font-mono text-sm">{appt.TIME}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-3">
                                        <button
                                            onClick={() => openEditModal(appt)}
                                            className="text-slate-500 hover:text-blue-400 transition-colors p-2 hover:bg-blue-400/10 rounded-lg"
                                            title="Edit"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() => setDeleteId(appt.APPOINTMENT_ID)}
                                            className="text-slate-500 hover:text-rose-400 transition-colors p-2 hover:bg-rose-400/10 rounded-lg"
                                            title="Cancel"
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

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-dark-card border border-dark-border p-8 rounded-3xl w-full max-w-sm shadow-2xl transform transition-all animate-in fade-in zoom-in duration-200">
                        <div className="w-16 h-16 bg-rose-900/20 rounded-2xl flex items-center justify-center text-rose-500 mb-6 mx-auto ring-1 ring-rose-500/30">
                            <AlertCircle size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-white text-center mb-2">Cancel Appointment?</h2>
                        <p className="text-slate-400 text-center mb-8">This action will remove the consultation from the clinical schedule permanently.</p>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => deleteMutation.mutate(deleteId)}
                                disabled={deleteMutation.isLoading}
                                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
                            >
                                {deleteMutation.isLoading ? 'Processing...' : 'Yes, Cancel Appointment'}
                            </button>
                            <button
                                onClick={() => setDeleteId(null)}
                                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-xl transition-all"
                            >
                                Keep Appointment
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Booking Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-dark-card border border-dark-border p-8 rounded-2xl w-full max-w-lg shadow-2xl relative my-auto">
                        <button onClick={closeModal} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors">
                            <AlertCircle size={24} className="rotate-45" />
                        </button>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-primary-900/30 rounded-xl text-primary-400">
                                <Plus size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">{editingAppointment ? 'Update Appointment' : 'Book Appointment'}</h2>
                                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Health Information System</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-5">
                            <div className="col-span-2">
                                <label className="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wider">USER_ID</label>
                                <input
                                    type="number"
                                    className={`input-field w-full group ${errors.user_id ? 'border-red-500' : ''}`}
                                    value={newAppt.user_id}
                                    placeholder="USER_ID"
                                    onChange={e => setNewAppt({ ...newAppt, user_id: e.target.value === '' ? '' : Number(e.target.value) })}
                                />
                                {errors.user_id && <p className="text-red-500 text-xs mt-1">{errors.user_id}</p>}
                            </div>
                            <div className="col-span-2">
                                <label className="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wider">STAFF_ID</label>
                                <input
                                    type="number"
                                    className={`input-field w-full ${errors.staff_id ? 'border-red-500' : ''}`}
                                    value={newAppt.staff_id}
                                    placeholder="STAFF_ID"
                                    onChange={e => setNewAppt({ ...newAppt, staff_id: e.target.value === '' ? '' : Number(e.target.value) })}
                                />
                                {errors.staff_id && <p className="text-red-500 text-xs mt-1">{errors.staff_id}</p>}
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wider">DATE</label>
                                <input
                                    type="date"
                                    className={`input-field w-full ${errors.date ? 'border-red-500' : ''}`}
                                    value={newAppt.date}
                                    onChange={e => setNewAppt({ ...newAppt, date: e.target.value })}
                                />
                                {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wider">TIME</label>
                                <input
                                    type="text"
                                    placeholder="HH:MM"
                                    maxLength="5"
                                    className={`input-field w-full ${errors.time ? 'border-red-500' : ''}`}
                                    value={newAppt.time}
                                    onChange={handleTimeChange}
                                    onBlur={handleTimeBlur}
                                />
                                {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time}</p>}
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={handleBook}
                                disabled={bookMutation.isLoading || putMutation.isLoading}
                                className="btn-primary flex-1 py-3 font-bold disabled:opacity-50"
                            >
                                {bookMutation.isLoading || putMutation.isLoading ? 'Processing...' : (editingAppointment ? 'Update via PL/SQL' : 'Confirm via PL/SQL')}
                            </button>
                            <button
                                onClick={closeModal}
                                className="bg-slate-800 hover:bg-slate-700 text-slate-300 flex-1 rounded-xl py-3 font-bold transition-all"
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

export default Appointments;
