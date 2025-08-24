import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WellnessCard from '../components/main/WellnessCard';
import EditSessionCard from '../components/main/EditSessionCard';
import AddSessionForm from '../components/main/AddSessionForm';
import { sessionApi } from '../lib/api';
import { message } from 'antd';


function DashBoard({ user }) {
    const [navlink, setnavlink] = useState('dashboard');
    const navigate = useNavigate();
    const [editMode, setEditMode] = useState(false);
    const [editSession, setEditSession] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Fetch all sessions on mount or when navlink changes
    useEffect(() => {
        if (navlink === 'dashboard' || navlink === 'my-sessions') {
            fetchSessions();
        }
        // eslint-disable-next-line
    }, [navlink]);

    const fetchSessions = async () => {
        setLoading(true);
        try {
            const res = await sessionApi.getSessions();
            console.log(res,"sessions response");
            
            setSessions(res?.data || []);
        } catch (err) {
            message.error('Failed to fetch sessions');
        } finally {
            setLoading(false);
        }
    };

    // Handlers for draft actions
    const handleEdit = (session) => {
        setEditSession(session);
        setEditMode(true);
    };
    const handleDelete = async (id) => {
        try {
            await sessionApi.deleteSession(id);
            message.success('Session deleted');
            fetchSessions();
        } catch {
            message.error('Delete failed');
        }
    };
    const handlePublish = async (session) => {
        try {
            await sessionApi.updateSession(session._id, { ...session, status: 'published' });
            message.success('Session published');
            fetchSessions();
        } catch {
            message.error('Publish failed');
        }
    };

    function onCloseEdit() {
        setEditMode(false);
        setEditSession(null);
        fetchSessions();
    }

    // Filter sessions
    const publishedSessions = sessions.filter(s => s.status === 'published' || s.status === 'Published');
    const draftSessions = sessions.filter(s => s.status === 'draft' || s.status === 'Draft');

    // Logout handler
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        message.success('Logged out successfully');
        navigate('/');
    };

    return (
        <div className="flex flex-row min-h-screen">
            {/* Hamburger for mobile */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 bg-white border border-gray-300 rounded p-2 shadow"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
            >
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>

            {/* Sidebar for desktop */}
            <aside className="hidden md:flex md:flex-col md:w-[16%] bg-white border-r border-gray-200 shadow-sm relative">
                <div className="flex flex-col items-center py-8 gap-2">
                    <div className="text-2xl font-bold tracking-tight mb-2 text-gray-800">Wellness</div>
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-6 border border-gray-300">
                        <span className="text-gray-500 text-xl font-bold">WP</span>
                    </div>
                </div>
                <nav className="flex-1 flex flex-col gap-1 px-2">
                    <button className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-150 text-gray-700 ${navlink === 'dashboard' ? 'bg-gray-100 font-semibold border-l-4 border-blue-500' : 'hover:bg-gray-50'}`} onClick={() => setnavlink('dashboard')}>
                        <span role="img" aria-label="dashboard">🏠</span> Dashboard
                    </button>
                    <button className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-150 text-gray-700 ${navlink === 'my-sessions' ? 'bg-gray-100 font-semibold border-l-4 border-blue-500' : 'hover:bg-gray-50'}`} onClick={() => setnavlink('my-sessions')}>
                        <span role="img" aria-label="sessions">🗂️</span> My Sessions
                    </button>
                    <button className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-150 text-gray-700 ${navlink === 'add-session' ? 'bg-gray-100 font-semibold border-l-4 border-blue-500' : 'hover:bg-gray-50'}`} onClick={() => setnavlink('add-session')}>
                        <span role="img" aria-label="add">➕</span> Add Session
                    </button>
                </nav>
                <div className="absolute bottom-0 left-0 w-full p-4">
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all duration-150 border border-gray-300">
                        <span role="img" aria-label="logout">🚪</span> Logout
                    </button>
                </div>
            </aside>

            {/* Sidebar drawer for mobile */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 flex">
                    {/* Overlay */}
                    <div className="fixed inset-0 bg-black bg-opacity-30" onClick={() => setSidebarOpen(false)}></div>
                    <aside className="relative w-64 bg-white border-r border-gray-200 shadow-lg flex flex-col h-full animate-slideInLeft">
                        <div className="flex flex-col items-center py-8 gap-2">
                            <div className="text-2xl font-bold tracking-tight mb-2 text-gray-800">Wellness</div>
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-6 border border-gray-300">
                                <span className="text-gray-500 text-xl font-bold">WP</span>
                            </div>
                        </div>
                        <nav className="flex-1 flex flex-col gap-1 px-2">
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-150 text-gray-700 ${navlink === 'dashboard' ? 'bg-gray-100 font-semibold border-l-4 border-blue-500' : 'hover:bg-gray-50'}`} onClick={() => { setnavlink('dashboard'); setSidebarOpen(false); }}>
                                <span role="img" aria-label="dashboard">🏠</span> Dashboard
                            </button>
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-150 text-gray-700 ${navlink === 'my-sessions' ? 'bg-gray-100 font-semibold border-l-4 border-blue-500' : 'hover:bg-gray-50'}`} onClick={() => { setnavlink('my-sessions'); setSidebarOpen(false); }}>
                                <span role="img" aria-label="sessions">🗂️</span> My Sessions
                            </button>
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-150 text-gray-700 ${navlink === 'add-session' ? 'bg-gray-100 font-semibold border-l-4 border-blue-500' : 'hover:bg-gray-50'}`} onClick={() => { setnavlink('add-session'); setSidebarOpen(false); }}>
                                <span role="img" aria-label="add">➕</span> Add Session
                            </button>
                        </nav>
                        <div className="absolute bottom-0 left-0 w-full p-4">
                            <button onClick={() => { handleLogout(); setSidebarOpen(false); }} className="w-full flex items-center gap-2 px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all duration-150 border border-gray-300">
                                <span role="img" aria-label="logout">🚪</span> Logout
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main */}
            <div className="md:w-[84%] w-full p-4 bg-gray-50 min-h-screen">
                {navlink === 'dashboard' && (
                    <div>
                        <h1 className="text-2xl font-bold mb-4">Published Sessions</h1>
                        {loading ? (
                            <p>Loading...</p>
                        ) : publishedSessions.length === 0 ? (
                            <p>No published sessions found.</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {publishedSessions.map(session => (
                                    <WellnessCard key={session._id} session={session} />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {navlink === 'my-sessions' && (
                    <div>
                        <h1 className="text-2xl font-bold mb-4">My Draft Sessions</h1>
                        {loading ? (
                            <p>Loading...</p>
                        ) : draftSessions.length === 0 ? (
                            <p>No draft sessions found.</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {draftSessions.map(session => (
                                    <WellnessCard
                                        key={session._id}
                                        session={session}
                                        actions={{
                                            onEdit: () => handleEdit(session),
                                            onDelete: () => handleDelete(session._id),
                                            onPublish: () => handlePublish(session),
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {navlink === 'add-session' && (
                    <div>
                        <h1 className="text-2xl font-bold mb-4">Add Session</h1>
                        <AddSessionForm onSuccess={fetchSessions} />
                    </div>
                )}

                {editMode && (
                    <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <EditSessionCard session={editSession} onClose={onCloseEdit} />
                    </div>
                )}
            </div>
        </div>
    );
}

export default DashBoard;
