import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { Activity, ShieldCheck, Heart, Plus, Pencil, Trash2, Users, X, ChevronDown, ChevronUp, UserMinus, Search } from 'lucide-react';

const Programs = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProgram, setEditingProgram] = useState(null);
    const [formData, setFormData] = useState({ program_name: '', type: 'Physical' });
    const [expandedProgram, setExpandedProgram] = useState(null); // ID of program showing enrollments
    const [enrollingPatient, setEnrollingPatient] = useState({ programId: null, userId: '' });
    const [errors, setErrors] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

    const validateForm = () => {
        const newErrors = {};

        if (!formData.program_name || formData.program_name.trim().length < 3) {
            newErrors.program_name = "Min 3 characters required";
        }

        const validTypes = ['Physical', 'Mental', 'Nutritional', 'Social'];
        if (!validTypes.includes(formData.type)) {
            newErrors.type = "Invalid type selected";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (validateForm()) {
            saveMutation.mutate(formData);
        }
    };

    const queryClient = useQueryClient();

    const { data: programs, isLoading } = useQuery(['programs'], () => api.get('/programs/').then(res => res.data));

    const filteredPrograms = programs?.filter(prog => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        return (
            (prog.PROGRAM_NAME && prog.PROGRAM_NAME.toLowerCase().includes(q)) ||
            (prog.TYPE && prog.TYPE.toLowerCase().includes(q))
        );
    });

    const { data: patients } = useQuery(['users'], () => api.get('/users/').then(res => res.data));

    // Fetch enrollments for the expanded program
    const { data: enrollments, isLoading: isLoadingEnrollments } = useQuery(
        ['program_enrollments', expandedProgram],
        () => expandedProgram ? api.get(`/programs/${expandedProgram}/enrollments`).then(res => res.data) : null,
        { enabled: !!expandedProgram }
    );

    const saveMutation = useMutation((p) =>
        editingProgram
            ? api.put(`/programs/${editingProgram.PROGRAM_ID}`, p)
            : api.post('/programs/', p),
        {
            onSuccess: () => {
                queryClient.invalidateQueries(['programs']);
                closeModal();
            }
        });

    const deleteMutation = useMutation((id) => api.delete(`/programs/${id}`), {
        onSuccess: () => queryClient.invalidateQueries(['programs'])
    });

    const unenrollMutation = useMutation(({ userId, programId }) => {
        const url = `/programs/enroll/${userId}/${programId}`;
        console.log(`Unenrolling: ${url}`);
        return api.delete(url);
    }, {
        onSuccess: () => {
            queryClient.invalidateQueries(['programs']);
            queryClient.invalidateQueries(['program_enrollments', expandedProgram]);
            alert("Patient unenrolled successfully.");
        },
        onError: (err) => {
            console.error("Unenroll Error Object:", err);
            alert(`Unenroll failed: ${err.message}${err.response ? ` - ${JSON.stringify(err.response.data)}` : ''}`);
        }
    });

    const enrollMutation = useMutation((payload) => api.post('/programs/enroll', payload), {
        onSuccess: () => {
            queryClient.invalidateQueries(['programs']);
            queryClient.invalidateQueries(['program_enrollments', expandedProgram]);
            setEnrollingPatient({ programId: null, userId: '' });
            alert("Patient enrolled successfully!");
        },
        onError: (err) => alert("Enrollment failed: " + (err.response?.data?.detail || err.message))
    });

    const openModal = (prog = null) => {
        if (prog) {
            setEditingProgram(prog);
            setFormData({ program_name: prog.PROGRAM_NAME, type: prog.TYPE });
        } else {
            setEditingProgram(null);
            setFormData({ program_name: '', type: 'Physical' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProgram(null);
        setFormData({ program_name: '', type: 'Physical' });
        setErrors({});
    };

    const handleDelete = (id, name) => {
        if (window.confirm(`Are you sure you want to delete program "${name}"? This will unenroll all patients.`)) {
            deleteMutation.mutate(id);
        }
    };

    const handleUnenroll = (userId, programId, userName) => {
        if (window.confirm(`Unenroll ${userName} from this program?`)) {
            unenrollMutation.mutate({ userId, programId });
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-widest uppercase">WELLNESS_PROGRAM</h1>
                    <p className="text-slate-400">Design and manage health tracks for patients</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} /> Create New Program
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
                    placeholder="Search programs by name or type..."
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
                            <th className="px-6 py-4 text-[11px] font-bold tracking-wider">PROGRAM_ID</th>
                            <th className="px-6 py-4 text-[11px] font-bold tracking-wider">PROGRAM_NAME</th>
                            <th className="px-6 py-4 text-[11px] font-bold tracking-wider">TYPE</th>
                            <th className="px-6 py-4 text-[11px] font-bold tracking-wider text-center">ENROLLED</th>
                            <th className="px-6 py-4 text-[11px] font-bold tracking-wider text-center">ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                        {isLoading ? (
                            <tr><td colSpan="5" className="text-center py-8 italic text-slate-500">Retrieving wellness programs...</td></tr>
                        ) : filteredPrograms?.length > 0 ? filteredPrograms.map((prog) => (
                            <React.Fragment key={prog.PROGRAM_ID}>
                                <tr className="hover:bg-slate-800/50 transition-colors group">
                                    <td className="px-6 py-4 text-sm font-mono text-primary-500">{prog.PROGRAM_ID}</td>
                                    <td className="px-6 py-4 text-white font-medium">{prog.PROGRAM_NAME}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-0.5 rounded bg-emerald-900/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                                            {prog.TYPE}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center text-slate-400 text-sm">{prog.ENROLLED_COUNT}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                onClick={() => setExpandedProgram(expandedProgram === prog.PROGRAM_ID ? null : prog.PROGRAM_ID)}
                                                className={`p-2 rounded-lg transition-all ${expandedProgram === prog.PROGRAM_ID ? 'bg-primary-500 text-white' : 'text-slate-500 hover:bg-slate-800'}`}
                                                title="View Enrollments"
                                            >
                                                {expandedProgram === prog.PROGRAM_ID ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                            </button>
                                            <button
                                                onClick={() => openModal(prog)}
                                                className="p-2 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                                                title="Edit"
                                            >
                                                <Pencil size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(prog.PROGRAM_ID, prog.PROGRAM_NAME)}
                                                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                {expandedProgram === prog.PROGRAM_ID && (
                                    <tr>
                                        <td colSpan="5" className="bg-slate-900/50 px-8 py-6">
                                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                                                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest text-primary-400">ENROLLED PATIENTS</h4>
                                                <div className="flex gap-2 w-full sm:w-auto">
                                                    <select
                                                        className="input-field text-xs py-1 h-8 min-w-[120px]"
                                                        value={enrollingPatient.programId === prog.PROGRAM_ID ? enrollingPatient.userId : ''}
                                                        onChange={(e) => setEnrollingPatient({ programId: prog.PROGRAM_ID, userId: e.target.value })}
                                                    >
                                                        <option value="">USER_ID</option>
                                                        {patients?.map(p => (
                                                            <option key={p.USER_ID} value={p.USER_ID}>{p.USER_ID}</option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        onClick={() => enrollMutation.mutate({
                                                            user_id: Number(enrollingPatient.userId),
                                                            program_id: Number(prog.PROGRAM_ID)
                                                        })}
                                                        disabled={enrollMutation.isLoading || enrollingPatient.programId !== prog.PROGRAM_ID || !enrollingPatient.userId}
                                                        className="btn-primary px-3 h-8 text-[10px] font-bold uppercase tracking-wider disabled:opacity-50"
                                                    >
                                                        Enroll
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            {isLoadingEnrollments ? (
                                                <div className="text-center py-4 text-slate-500 text-sm italic">Loading members...</div>
                                            ) : enrollments?.length > 0 ? (
                                                <table className="w-full text-left text-xs border-t border-dark-border/50">
                                                    <thead>
                                                        <tr className="text-slate-500 border-b border-dark-border/30">
                                                            <th className="py-3 px-2 font-bold uppercase tracking-wider">USER_ID</th>
                                                            <th className="py-3 px-2 font-bold uppercase tracking-wider">ENROLLMENT_DATE</th>
                                                            <th className="py-3 px-2 text-center font-bold uppercase tracking-wider">ACTIONS</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-dark-border/20">
                                                        {enrollments.map((enr) => (
                                                            <tr key={enr.USER_ID}>
                                                                <td className="py-3 px-2 text-white font-mono">{enr.USER_ID}</td>
                                                                <td className="py-3 px-2 text-slate-400">
                                                                    {new Date(enr.ENROLLMENT_DATE).toLocaleDateString()}
                                                                </td>
                                                                <td className="py-3 px-2 text-center">
                                                                    <button
                                                                        onClick={() => handleUnenroll(enr.USER_ID, prog.PROGRAM_ID, enr.USER_ID)}
                                                                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-all"
                                                                        title="Unenroll"
                                                                    >
                                                                        <UserMinus size={14} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <div className="text-center py-6 bg-dark-card/30 rounded-xl border border-dashed border-dark-border text-slate-500 text-sm italic">
                                                    No patients enrolled in this program.
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        )) : (
                            <tr><td colSpan="5" className="text-center py-20 italic text-slate-500">No programs found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Program Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-card border border-dark-border p-8 rounded-2xl w-full max-w-md shadow-2xl relative">
                        <button onClick={closeModal} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                            <X size={24} />
                        </button>
                        <h2 className="text-2xl font-bold text-white mb-6">
                            {editingProgram ? 'Edit Wellness Program' : 'Create New Program'}
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block tracking-wider">PROGRAM_NAME</label>
                                <input
                                    className={`input-field w-full ${errors.program_name ? 'border-red-500' : ''}`}
                                    value={formData.program_name}
                                    placeholder="PROGRAM_NAME"
                                    onChange={e => setFormData({ ...formData, program_name: e.target.value })}
                                />
                                {errors.program_name && <p className="text-red-500 text-xs mt-1">{errors.program_name}</p>}
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block tracking-wider">TYPE</label>
                                <select
                                    className={`input-field w-full ${errors.type ? 'border-red-500' : ''}`}
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="Physical">Physical</option>
                                    <option value="Mental">Mental</option>
                                    <option value="Nutritional">Nutritional</option>
                                    <option value="Social">Social</option>
                                </select>
                                {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={handleSave}
                                disabled={saveMutation.isLoading}
                                className="btn-primary flex-1"
                            >
                                {saveMutation.isLoading ? 'Processing...' : editingProgram ? 'Update Program' : 'Create Program'}
                            </button>
                            <button onClick={closeModal} className="bg-slate-700 hover:bg-slate-600 text-white flex-1 rounded-lg py-2">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Programs;
