import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Search,
    Plus,
    Edit,
    Trash2,
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    Tag,
    Layers,
    FileText
} from 'lucide-react';

const Inventario = () => {
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [pagina, setPagina] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Nuevos estados para Modales y CRUD
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    const [formData, setFormData] = useState({
        cod_prod: '',
        nombre: '',
        categoria: '',
        principio_activo: '',
        forma_farmaceutica: '',
        registro_sanitario: '',
        precio_venta: '',
        stock_actual: '',
        stock_minimo: ''
    });

    const limite = 12; // 12 productos por página para la cuadrícula

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (busqueda.trim() !== '') {
                buscarProductosBackend(busqueda);
            } else {
                obtenerProductos();
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [pagina, busqueda]);

    const obtenerProductos = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:3000/api/productos?page=${pagina}&limit=${limite}`);
            setProductos(response.data.data || []);
            setTotalPaginas(response.data.paginas || 1);
            setTotalItems(response.data.total || 0);
            setLoading(false);
        } catch (error) {
            console.error('Error al obtener productos:', error);
            setLoading(false);
        }
    };

    const buscarProductosBackend = async (termino) => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:3000/api/productos/buscar?q=${termino}`);
            setProductos(response.data || []);
            setTotalPaginas(1); // El endpoint de búsqueda no está paginado actualmente
            setTotalItems(response.data.length || 0);
            setLoading(false);
        } catch (error) {
            console.error('Error en la búsqueda:', error);
            setLoading(false);
        }
    };

    // Usar directamente los productos obtenidos del backend
    const productosFiltrados = productos;

    const handleAddClick = () => {
        setModalMode('add');
        setFormData({
            cod_prod: '', nombre: '', categoria: '', principio_activo: '', forma_farmaceutica: '',
            registro_sanitario: '', precio_venta: '', stock_actual: '', stock_minimo: ''
        });
        setSelectedProduct(null);
        setShowModal(true);
    };

    const handleEditClick = (prod) => {
        setModalMode('edit');
        setFormData({
            cod_prod: prod.cod_prod || '',
            nombre: prod.nombre || '',
            categoria: prod.categoria || '',
            principio_activo: prod.principio_activo || '',
            forma_farmaceutica: prod.forma_farmaceutica || '',
            registro_sanitario: prod.registro_sanitario || '',
            precio_venta: prod.precio_venta || '',
            stock_actual: prod.stock_actual || '',
            stock_minimo: prod.stock_minimo || ''
        });
        setSelectedProduct(prod);
        setShowModal(true);
    };

    const handleDeleteClick = (prod) => {
        setProductToDelete(prod);
        setShowDeleteConfirm(true);
    };

    const handleGuardar = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'add') {
                await axios.post('http://localhost:3000/api/productos', formData);
                setBusqueda(''); // Limpiar búsqueda
                setPagina(1);    // Volver a la primera página para ver la lista actualizada (aunque por orden alfabético puede estar en otra)
            } else {
                await axios.put(`http://localhost:3000/api/productos/${selectedProduct.id}`, formData);
            }
            setShowModal(false);
            // Si la búsqueda se limpió y la página cambió a 1, el useEffect ya se encargará de llamar a obtenerProductos() o buscarProductosBackend()
            // Pero llamamos a obtenerProductos para el caso de edición si no cambian los filtros
            if (modalMode !== 'add') {
                if (busqueda.trim() !== '') {
                    buscarProductosBackend(busqueda);
                } else {
                    obtenerProductos();
                }
            }
        } catch (error) {
            console.error('Error al guardar producto', error);
            alert('Error al guardar producto: ' + (error.response?.data?.msg || error.message));
        }
    };

    const confirmarEliminar = async () => {
        if (!productToDelete) return;
        try {
            await axios.delete(`http://localhost:3000/api/productos/${productToDelete.id}`);
            setShowDeleteConfirm(false);
            setProductToDelete(null);
            if (busqueda.trim() !== '') {
                buscarProductosBackend(busqueda);
            } else {
                obtenerProductos();
            }
        } catch (error) {
            console.error('Error al eliminar producto', error);
            alert('Error al eliminar producto: ' + (error.response?.data?.msg || error.message));
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h1>Catálogo de Inventario</h1>
                    <p style={{ color: '#6b7280' }}>Gestiona los {totalItems} productos disponibles</p>
                </div>
                <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={handleAddClick}>
                    <Plus size={18} /> Nuevo Producto
                </button>
            </div>

            <div className="card" style={{ marginBottom: '32px' }}>
                <div style={{ position: 'relative' }}>
                    <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={20} />
                    <input
                        type="text"
                        placeholder="Buscar producto por nombre o código..."
                        style={{ paddingLeft: '44px' }}
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '80px' }}>
                    <div className="spinner">Cargando catálogo...</div>
                </div>
            ) : (
                <>
                    <div className="product-grid">
                        {productosFiltrados.map((prod) => (
                            <div key={prod.id} className="product-card">
                                <div className="product-card-body">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#2563eb', backgroundColor: '#eff6ff', padding: '4px 8px', borderRadius: '4px' }}>
                                            {prod.cod_prod}
                                        </span>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button style={{ color: '#9ca3af', background: 'none', cursor: 'pointer' }} title="Editar" onClick={() => handleEditClick(prod)}><Edit size={16} /></button>
                                            <button style={{ color: '#fca5a5', background: 'none', cursor: 'pointer' }} title="Eliminar" onClick={() => handleDeleteClick(prod)}><Trash2 size={16} /></button>
                                        </div>
                                    </div>

                                    <h3 style={{ fontSize: '16px', marginBottom: '4px', color: '#111827' }}>{prod.nombre}</h3>
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                        <span style={{ fontSize: '11px', color: '#6b7280', border: '1px solid #e5e7eb', padding: '2px 6px', borderRadius: '4px' }}>
                                            {prod.categoria}
                                        </span>
                                        <span style={{ fontSize: '11px', color: '#2563eb', border: '1px solid #dbeafe', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#f0f9ff' }}>
                                            {prod.principio_activo || 'Sin principio activo'}
                                        </span>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4b5563' }}>
                                            <Layers size={14} />
                                            <span>{prod.forma_farmaceutica}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4b5563' }}>
                                            <FileText size={14} />
                                            <span>{prod.registro_sanitario}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="product-card-footer">
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase' }}>Precio</span>
                                        <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827' }}>S/ {Number(prod.precio_venta).toFixed(2)}</span>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase' }}>Stock</span>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            justifyContent: 'flex-end',
                                            color: prod.stock_actual <= prod.stock_minimo ? '#ef4444' : '#10b981',
                                            fontWeight: 'bold',
                                            fontSize: '16px'
                                        }}>
                                            {prod.stock_actual <= prod.stock_minimo && <AlertTriangle size={14} />}
                                            {prod.stock_actual}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    <div className="pagination">
                        <button
                            className="page-btn"
                            disabled={pagina === 1}
                            onClick={() => setPagina(pagina - 1)}
                        >
                            <ChevronLeft size={18} /> Anterior
                        </button>
                        <span className="page-info">
                            Página <strong>{pagina}</strong> de <strong>{totalPaginas}</strong>
                        </span>
                        <button
                            className="page-btn"
                            disabled={pagina === totalPaginas}
                            onClick={() => setPagina(pagina + 1)}
                        >
                            Siguiente <ChevronRight size={18} />
                        </button>
                    </div>
                </>
            )}

            {/* Modal de Formulario (Agregar/Editar) */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
                }}>
                    <div className="card glass" style={{ width: '100%', maxWidth: '600px', padding: '30px', backgroundColor: '#ffffff', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ marginBottom: '20px', color: '#1f2937' }}>{modalMode === 'add' ? 'Nuevo Producto' : 'Editar Producto'}</h3>

                        <form onSubmit={handleGuardar}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Código de Producto</label>
                                    <input type="text" required value={formData.cod_prod} onChange={(e) => setFormData({ ...formData, cod_prod: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} disabled={modalMode === 'edit'} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Nombre</label>
                                    <input type="text" required value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Categoría</label>
                                    <input type="text" value={formData.categoria} onChange={(e) => setFormData({ ...formData, categoria: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Principio Activo</label>
                                    <input type="text" value={formData.principio_activo} onChange={(e) => setFormData({ ...formData, principio_activo: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Forma Farmacéutica</label>
                                    <input type="text" value={formData.forma_farmaceutica} onChange={(e) => setFormData({ ...formData, forma_farmaceutica: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Registro Sanitario</label>
                                    <input type="text" value={formData.registro_sanitario} onChange={(e) => setFormData({ ...formData, registro_sanitario: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Precio de Venta (S/)</label>
                                    <input type="number" step="0.01" required value={formData.precio_venta} onChange={(e) => setFormData({ ...formData, precio_venta: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Stock Actual</label>
                                    <input type="number" required value={formData.stock_actual} onChange={(e) => setFormData({ ...formData, stock_actual: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0' }}>
                                    <label style={{ fontSize: '14px', color: '#4b5563' }}>Stock Mínimo</label>
                                    <input type="number" required value={formData.stock_minimo} onChange={(e) => setFormData({ ...formData, stock_minimo: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: 'transparent', cursor: 'pointer', color: '#4b5563', fontWeight: 'bold' }}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-primary" style={{ flex: 1, padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    {modalMode === 'add' ? 'Guardar Producto' : 'Actualizar Producto'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación */}
            {showDeleteConfirm && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
                }}>
                    <div className="card glass" style={{ width: '100%', maxWidth: '400px', padding: '30px', backgroundColor: '#ffffff' }}>
                        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fee2e2', color: '#ef4444', marginBottom: '16px' }}>
                                <AlertTriangle size={24} />
                            </div>
                            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Eliminar Producto</h3>
                            <p style={{ color: '#6b7280', fontSize: '14px' }}>
                                ¿Estás seguro de que deseas eliminar permanentemente el producto <strong>{productToDelete?.nombre}</strong>? Esta acción no se puede deshacer.
                            </p>
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button type="button" onClick={() => setShowDeleteConfirm(false)} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: 'transparent', cursor: 'pointer', color: '#4b5563', fontWeight: 'bold' }}>
                                Cancelar
                            </button>
                            <button type="button" onClick={confirmarEliminar} style={{ flex: 1, padding: '10px', borderRadius: '6px', backgroundColor: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                                Sí, eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventario;
