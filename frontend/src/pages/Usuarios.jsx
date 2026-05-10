import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Users,
    UserPlus,
    Edit,
    Trash2,
    Shield,
    CheckCircle,
    XCircle,
    Mail,
    User as UserIcon,
    AlertTriangle
} from 'lucide-react';

const Usuarios = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [selectedUser, setSelectedUser] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    const [formData, setFormData] = useState({
        nombre_completo: '',
        username: '',
        email: '',
        password: '',
        rol: 'vendedor',
        activo: true
    });

    useEffect(() => {
        obtenerUsuarios();
    }, []);

    const obtenerUsuarios = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3000/api/usuarios', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsuarios(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            setLoading(false);
        }
    };

    const handleAddClick = () => {
        setModalMode('add');
        setFormData({
            nombre_completo: '',
            username: '',
            email: '',
            password: '',
            rol: 'vendedor',
            activo: true
        });
        setShowModal(true);
    };

    const handleEditClick = (user) => {
        setModalMode('edit');
        setFormData({
            nombre_completo: user.nombre_completo,
            username: user.username,
            email: user.email,
            password: '', // No mostrar la contraseña actual
            rol: user.rol,
            activo: user.activo
        });
        setSelectedUser(user);
        setShowModal(true);
    };

    const handleDeleteClick = (user) => {
        setUserToDelete(user);
        setShowDeleteConfirm(true);
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            if (modalMode === 'add') {
                await axios.post('http://localhost:3000/api/usuarios/registro', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.put(`http://localhost:3000/api/usuarios/${selectedUser.id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setShowModal(false);
            obtenerUsuarios();
        } catch (error) {
            console.error('Error al guardar usuario', error);
            alert('Error: ' + (error.response?.data?.msg || error.message));
        }
    };

    const confirmarEliminar = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:3000/api/usuarios/${userToDelete.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowDeleteConfirm(false);
            obtenerUsuarios();
        } catch (error) {
            console.error('Error al eliminar usuario', error);
            alert('Error: ' + (error.response?.data?.msg || error.message));
        }
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Users size={32} color="#2563eb" /> Gestión de Usuarios
                    </h1>
                    <p style={{ color: '#6b7280' }}>Administra los accesos del personal de la botica</p>
                </div>
                <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={handleAddClick}>
                    <UserPlus size={18} /> Nuevo Usuario
                </button>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '80px' }}>
                    <div className="spinner">Cargando usuarios...</div>
                </div>
            ) : (
                <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                            <tr>
                                <th style={{ textAlign: 'left', padding: '16px', color: '#4b5563', fontSize: '14px' }}>Usuario</th>
                                <th style={{ textAlign: 'left', padding: '16px', color: '#4b5563', fontSize: '14px' }}>Email</th>
                                <th style={{ textAlign: 'left', padding: '16px', color: '#4b5563', fontSize: '14px' }}>Rol</th>
                                <th style={{ textAlign: 'left', padding: '16px', color: '#4b5563', fontSize: '14px' }}>Estado</th>
                                <th style={{ textAlign: 'right', padding: '16px', color: '#4b5563', fontSize: '14px' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map((user) => (
                                <tr key={user.id} style={{ borderBottom: '1px solid #f3f4f6', transition: '0.2s' }}>
                                    <td style={{ padding: '16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <UserIcon size={18} />
                                            </div>
                                            <div>
                                                <p style={{ fontWeight: '600', color: '#111827', margin: 0 }}>{user.nombre_completo}</p>
                                                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>@{user.username}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4b5563' }}>
                                            <Mail size={14} />
                                            <span style={{ fontSize: '14px' }}>{user.email}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        <div style={{ 
                                            display: 'inline-flex', 
                                            alignItems: 'center', 
                                            gap: '6px', 
                                            padding: '4px 10px', 
                                            borderRadius: '20px', 
                                            fontSize: '12px', 
                                            fontWeight: '600',
                                            backgroundColor: user.rol === 'admin' ? '#fef3c7' : '#dcfce7',
                                            color: user.rol === 'admin' ? '#92400e' : '#166534'
                                        }}>
                                            <Shield size={12} />
                                            {user.rol.charAt(0).toUpperCase() + user.rol.slice(1)}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            {user.activo ? (
                                                <>
                                                    <CheckCircle size={14} color="#10b981" />
                                                    <span style={{ fontSize: '14px', color: '#10b981' }}>Activo</span>
                                                </>
                                            ) : (
                                                <>
                                                    <XCircle size={14} color="#ef4444" />
                                                    <span style={{ fontSize: '14px', color: '#ef4444' }}>Inactivo</span>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                            <button 
                                                onClick={() => handleEditClick(user)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', transition: '0.2s' }}
                                                onMouseOver={(e) => e.currentTarget.style.color = '#2563eb'}
                                                onMouseOut={(e) => e.currentTarget.style.color = '#6b7280'}
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteClick(user)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', transition: '0.2s' }}
                                                onMouseOver={(e) => e.currentTarget.style.color = '#ef4444'}
                                                onMouseOut={(e) => e.currentTarget.style.color = '#6b7280'}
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
            )}

            {/* Modal Formulario */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
                }}>
                    <div className="card scale-in" style={{ width: '100%', maxWidth: '500px', padding: '30px', backgroundColor: '#fff' }}>
                        <h2 style={{ marginBottom: '24px', fontSize: '20px', color: '#111827' }}>
                            {modalMode === 'add' ? 'Registrar Nuevo Empleado' : 'Editar Usuario'}
                        </h2>

                        <form onSubmit={handleGuardar}>
                            <div className="form-group">
                                <label>Nombre Completo</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="Ej: Juan Pérez"
                                    value={formData.nombre_completo} 
                                    onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })} 
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Usuario</label>
                                    <input 
                                        type="text" 
                                        required 
                                        placeholder="juan.perez"
                                        value={formData.username} 
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })} 
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input 
                                        type="email" 
                                        required 
                                        placeholder="juan@novasalud.com"
                                        value={formData.email} 
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Contraseña {modalMode === 'edit' && '(dejar en blanco para no cambiar)'}</label>
                                <input 
                                    type="password" 
                                    required={modalMode === 'add'} 
                                    value={formData.password} 
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Rol de Acceso</label>
                                    <select 
                                        value={formData.rol} 
                                        onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }}
                                    >
                                        <option value="vendedor">Vendedor</option>
                                        <option value="farmaceutico">Farmacéutico</option>
                                        <option value="admin">Administrador</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Estado</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                                        <input 
                                            type="checkbox" 
                                            checked={formData.activo} 
                                            onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                                            style={{ width: '20px', height: '20px' }}
                                        />
                                        <span>Usuario Activo</span>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowModal(false)}
                                    style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', background: 'none', cursor: 'pointer', fontWeight: '600', color: '#4b5563' }}
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn-primary"
                                    style={{ flex: 1, padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
                                >
                                    {modalMode === 'add' ? 'Registrar' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Confirmar Eliminación */}
            {showDeleteConfirm && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
                }}>
                    <div className="card scale-in" style={{ width: '100%', maxWidth: '400px', padding: '30px', backgroundColor: '#fff', textAlign: 'center' }}>
                        <div style={{ width: '64px', height: '64px', backgroundColor: '#fee2e2', color: '#ef4444', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <AlertTriangle size={32} />
                        </div>
                        <h3 style={{ color: '#111827', marginBottom: '12px' }}>¿Eliminar Usuario?</h3>
                        <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
                            Estás a punto de eliminar a <strong>{userToDelete?.nombre_completo}</strong>. Esta acción quitará su acceso al sistema de forma permanente.
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button 
                                onClick={() => setShowDeleteConfirm(false)}
                                style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', background: 'none', cursor: 'pointer', fontWeight: '600', color: '#4b5563' }}
                            >
                                Cancelar
                            </button>
                            <button 
                                onClick={confirmarEliminar}
                                style={{ flex: 1, padding: '12px', borderRadius: '8px', backgroundColor: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontWeight: '600' }}
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Usuarios;
