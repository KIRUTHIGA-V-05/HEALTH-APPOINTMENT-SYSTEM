import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Staff from './pages/Staff';
import Appointments from './pages/Appointments';
import Programs from './pages/Programs';
import Diagnosis from './pages/Diagnosis';
import FacultyDBView from './pages/FacultyDBView';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: false,
        },
    },
});

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Router>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/patients" element={<Patients />} />
                        <Route path="/staff" element={<Staff />} />
                        <Route path="/appointments" element={<Appointments />} />
                        <Route path="/programs" element={<Programs />} />
                        <Route path="/diagnosis" element={<Diagnosis />} />
                        <Route path="/faculty" element={<FacultyDBView />} />
                    </Route>
                </Routes>
            </Router>
        </QueryClientProvider>
    );
}

export default App;
