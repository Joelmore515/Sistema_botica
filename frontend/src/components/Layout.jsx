import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    LayoutDashboard, 
    Package, 
    ShoppingCart, 
    Users, 
    LogOut,
    Menu
} from 'lucide-react';

const Layout = () => {
    const { logout, user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const menuItems = [
        { path: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { path: '/inventario', icon: <Package size={20} />, label: 'Inventario' },
        { path: '/ventas', icon: <ShoppingCart size={20} />, label: 'Nueva Venta' },
    ];

    if (user?.rol === 'admin') {
        menuItems.push({ path: '/usuarios', icon: <Users size={20} />, label: 'Usuarios' });
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="app-container">
            {/* Sidebar */}
            <aside className="sidebar">
                <div style={{ marginBottom: '40px', textAlign: 'center' }}>
                    <h2 style={{ color: '#10b981' }}>NovaSalud</h2>
                    <p style={{ fontSize: '12px', color: '#9ca3af' }}>Sistema de Botica</p>
                </div>

                <nav style={{ flex: 1 }}>
                    {menuItems.map((item) => (
                        <Link 
                            key={item.path} 
                            to={item.path}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px',
                                color: location.pathname === item.path ? '#fff' : '#9ca3af',
                                textDecoration: 'none',
                                backgroundColor: location.pathname === item.path ? '#2563eb' : 'transparent',
                                borderRadius: '8px',
                                marginBottom: '8px',
                                transition: '0.2s'
                            }}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <button 
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px',
                        color: '#fca5a5',
                        background: 'transparent',
                        textAlign: 'left',
                        width: '100%',
                        marginTop: 'auto'
                    }}
                >
                    <LogOut size={20} />
                    <span>Cerrar Sesión</span>
                </button>
            </aside>

            {/* Main Content Area */}
            <main className="main-content">
                <header className="topbar">
                    <button style={{ background: 'transparent', color: '#1f2937' }}>
                        <Menu size={24} />
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '14px', fontWeight: '600' }}>{user?.nombre}</p>
                            <p style={{ fontSize: '12px', color: '#6b7280' }}>{user?.rol?.toUpperCase()}</p>
                        </div>
                        <div style={{ 
                            width: '40px', 
                            height: '40px', 
                            borderRadius: '50%', 
                            backgroundColor: '#2563eb',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 'bold'
                        }}>
                            {user?.nombre?.charAt(0)}
                        </div>
                    </div>
                </header>

                <div className="content-body">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
