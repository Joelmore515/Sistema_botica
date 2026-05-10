import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Pill } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, register } = useAuth();
    const navigate = useNavigate();

    // Estados para el modal de registro
    const [showRegister, setShowRegister] = useState(false);
    const [regData, setRegData] = useState({
        nombre_completo: '',
        username: '',
        email: '',
        password: '',
        rol: 'vendedor'
    });
    const [regError, setRegError] = useState('');
    const [regSuccess, setRegSuccess] = useState('');
    const [regLoading, setRegLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        const result = await login(username, password);
        if (result.success) {
            navigate('/');
        } else {
            setError(result.message);
        }
        setLoading(false);
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setRegLoading(true);
        setRegError('');
        setRegSuccess('');

        const result = await register(regData);
        if (result.success) {
            setRegSuccess('Usuario registrado con éxito. Ahora puedes iniciar sesión.');
            setRegData({
                nombre_completo: '',
                username: '',
                email: '',
                password: '',
                rol: 'vendedor'
            });
            setTimeout(() => {
                setShowRegister(false);
                setRegSuccess('');
            }, 3000);
        } else {
            setRegError(result.message);
        }
        setRegLoading(false);
    };

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #2563eb 0%, #10b981 100%)'
        }}>
            <div className="card glass" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{ 
                        width: '64px', 
                        height: '64px', 
                        backgroundColor: '#2563eb', 
                        borderRadius: '16px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        margin: '0 auto 16px',
                        color: 'white'
                    }}>
                        <Pill size={32} />
                    </div>
                    <h2 style={{ color: '#1f2937' }}>NovaSalud</h2>
                    <p style={{ color: '#6b7280' }}>Ingresa a tu cuenta</p>
                </div>

                {error && (
                    <div style={{ 
                        padding: '12px', 
                        backgroundColor: '#fef2f2', 
                        color: '#ef4444', 
                        borderRadius: '8px', 
                        marginBottom: '20px',
                        fontSize: '14px',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Nombre de Usuario</label>
                        <input 
                            type="text" 
                            placeholder="usuario123"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete="username"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Contraseña</label>
                        <input 
                            type="password" 
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="btn-primary" 
                        style={{ width: '100%', marginTop: '12px' }}
                        disabled={loading}
                    >
                        {loading ? 'Cargando...' : 'Iniciar Sesión'}
                    </button>
                    
                    <button 
                        type="button" 
                        onClick={() => setShowRegister(true)}
                        style={{ 
                            width: '100%', 
                            marginTop: '12px', 
                            backgroundColor: 'transparent', 
                            border: '1px solid #2563eb', 
                            color: '#2563eb', 
                            padding: '0.5rem 1rem', 
                            borderRadius: '0.375rem', 
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                    >
                        Registrarse
                    </button>
                </form>
            </div>

            {/* Modal de Registro */}
            {showRegister && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <div className="card glass" style={{ width: '100%', maxWidth: '400px', padding: '30px', backgroundColor: '#ffffff', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#1f2937' }}>Registrar Nuevo Usuario</h3>
                        
                        {regError && (
                            <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', textAlign: 'center' }}>
                                {regError}
                            </div>
                        )}
                        {regSuccess && (
                            <div style={{ padding: '12px', backgroundColor: '#ecfdf5', color: '#10b981', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', textAlign: 'center' }}>
                                {regSuccess}
                            </div>
                        )}

                        <form onSubmit={handleRegisterSubmit}>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ fontSize: '14px', color: '#4b5563' }}>Nombre Completo</label>
                                <input 
                                    type="text" 
                                    required 
                                    value={regData.nombre_completo} 
                                    onChange={(e) => setRegData({...regData, nombre_completo: e.target.value})} 
                                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ fontSize: '14px', color: '#4b5563' }}>Nombre de Usuario</label>
                                <input 
                                    type="text" 
                                    required 
                                    value={regData.username} 
                                    onChange={(e) => setRegData({...regData, username: e.target.value})} 
                                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ fontSize: '14px', color: '#4b5563' }}>Correo Electrónico</label>
                                <input 
                                    type="email" 
                                    required 
                                    value={regData.email} 
                                    onChange={(e) => setRegData({...regData, email: e.target.value})} 
                                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ fontSize: '14px', color: '#4b5563' }}>Contraseña</label>
                                <input 
                                    type="password" 
                                    required 
                                    value={regData.password} 
                                    onChange={(e) => setRegData({...regData, password: e.target.value})} 
                                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '20px' }}>
                                <label style={{ fontSize: '14px', color: '#4b5563' }}>Rol de Usuario</label>
                                <select 
                                    required 
                                    value={regData.rol} 
                                    onChange={(e) => setRegData({...regData, rol: e.target.value})} 
                                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: 'white' }}
                                >
                                    <option value="admin">Administrador</option>
                                    <option value="vendedor">Vendedor</option>
                                    <option value="farmaceutico">Farmacéutico</option>
                                </select>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowRegister(false)} 
                                    style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: 'transparent', cursor: 'pointer', color: '#4b5563', fontWeight: 'bold' }}
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn-primary" 
                                    style={{ flex: 1, padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }} 
                                    disabled={regLoading}
                                >
                                    {regLoading ? 'Registrando...' : 'Registrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;
