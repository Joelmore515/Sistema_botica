import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Search, 
    ShoppingCart, 
    Trash2, 
    CreditCard, 
    Plus, 
    Minus, 
    AlertCircle, 
    Banknote, 
    Smartphone, 
    FileText, 
    Ticket, 
    CheckCircle2,
    X,
    ClipboardList
} from 'lucide-react';

const Ventas = () => {
    const [busqueda, setBusqueda] = useState('');
    const [resultados, setResultados] = useState([]);
    const [carrito, setCarrito] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [metodoPago, setMetodoPago] = useState('EFECTIVO');
    const [tipoComprobante, setTipoComprobante] = useState('Boleta'); // Coincidir con ENUM: Boleta, Factura
    
    // Estados para el Modal de Éxito
    const [showSuccess, setShowSuccess] = useState(false);
    const [ventaRealizada, setVentaRealizada] = useState(null);

    // Efecto para búsqueda dinámica
    useEffect(() => {
        const buscarProductos = async () => {
            if (busqueda.trim().length < 2) {
                setResultados([]);
                return;
            }
            setLoading(true);
            try {
                const response = await axios.get(`http://localhost:3000/api/productos/buscar?q=${busqueda}`);
                setResultados(response.data);
            } catch (error) {
                console.error("Error al buscar productos", error);
            }
            setLoading(false);
        };

        const timeoutId = setTimeout(buscarProductos, 300);
        return () => clearTimeout(timeoutId);
    }, [busqueda]);

    // Recalcular total cuando cambie el carrito
    useEffect(() => {
        const nuevoTotal = carrito.reduce((acc, item) => {
            const precio = Number(item.precio_venta) || 0;
            return acc + (precio * item.cantidad);
        }, 0);
        setTotal(nuevoTotal);
    }, [carrito]);

    const agregarAlCarrito = (producto) => {
        if (producto.stock_actual <= 0) {
            alert("Producto sin stock");
            return;
        }

        const existe = carrito.find(item => item.id === producto.id);
        if (existe) {
            if (existe.cantidad >= producto.stock_actual) {
                alert("No hay más stock disponible");
                return;
            }
            setCarrito(carrito.map(item => 
                item.id === producto.id 
                ? { ...item, cantidad: item.cantidad + 1 } 
                : item
            ));
        } else {
            setCarrito([...carrito, { ...producto, cantidad: 1 }]);
        }
    };

    const actualizarCantidad = (id, delta) => {
        setCarrito(carrito.map(item => {
            if (item.id === id) {
                const nuevaCantidad = item.cantidad + delta;
                if (nuevaCantidad > 0 && nuevaCantidad <= item.stock_actual) {
                    return { ...item, cantidad: nuevaCantidad };
                }
            }
            return item;
        }));
    };

    const eliminarDelCarrito = (id) => {
        setCarrito(carrito.filter(item => item.id !== id));
    };

    const limpiarCarrito = () => {
        setCarrito([]);
    };

    const procesarVenta = async () => {
        if (carrito.length === 0) return;
        
        try {
            const payload = {
                tipo_comprobante: tipoComprobante, // 'Boleta' o 'Factura'
                metodo_pago: metodoPago,
                productos: carrito.map(item => ({
                    productoId: item.id,
                    cantidad: item.cantidad
                }))
            };
            
            const response = await axios.post('http://localhost:3000/api/ventas', payload);
            setVentaRealizada(response.data.data);
            setShowSuccess(true);
            setCarrito([]);
            setBusqueda('');
        } catch (error) {
            console.error("Error al procesar venta", error);
            const errorMsg = error.response?.data?.error || error.response?.data?.msg || error.message;
            alert("Error al procesar la venta: " + errorMsg);
        }
    };

    const descargarComprobante = (formato) => {
        alert(`Descargando ${tipoComprobante} #${ventaRealizada.id} en formato ${formato.toUpperCase()}...`);
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '24px', height: 'calc(100vh - 140px)' }}>
            {/* Buscador y Resultados */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ position: 'relative', marginBottom: '20px' }}>
                    <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={20} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre, código o principio activo..." 
                        style={{ paddingLeft: '44px', width: '100%' }}
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>
                
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>Buscando...</div>
                    ) : resultados.length > 0 ? (
                        <div style={{ display: 'grid', gap: '12px' }}>
                            {resultados.map(prod => (
                                <div key={prod.id} style={{ 
                                    padding: '12px', 
                                    border: '1px solid #f3f4f6', 
                                    borderRadius: '8px', 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center',
                                    backgroundColor: prod.stock_actual <= 0 ? '#f9fafb' : 'white'
                                }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#2563eb', backgroundColor: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                                {prod.cod_prod}
                                            </span>
                                            <h4 style={{ fontSize: '14px', margin: 0 }}>{prod.nombre}</h4>
                                        </div>
                                        <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0' }}>
                                            {prod.categoria} | Stock: <span style={{ color: prod.stock_actual <= 5 ? '#ef4444' : '#10b981', fontWeight: 'bold' }}>{prod.stock_actual}</span>
                                        </p>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ fontWeight: 'bold', color: '#111827' }}>S/ {Number(prod.precio_venta).toFixed(2)}</span>
                                        <button 
                                            onClick={() => agregarAlCarrito(prod)}
                                            disabled={prod.stock_actual <= 0}
                                            className="btn-primary" 
                                            style={{ padding: '6px 12px', fontSize: '12px' }}
                                        >
                                            <Plus size={14} /> Agregar
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : busqueda.length >= 2 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
                            <AlertCircle size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                            <p>No se encontraron productos que coincidan con "{busqueda}"</p>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
                            <Search size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                            <p>Ingresa al menos 2 caracteres para buscar</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Carrito / Resumen */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ShoppingCart size={24} color="#2563eb" />
                        <h3 style={{ margin: 0 }}>Detalle de Venta</h3>
                    </div>
                    {carrito.length > 0 && (
                        <button onClick={limpiarCarrito} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                            Limpiar Todo
                        </button>
                    )}
                </div>

                <div style={{ flex: 1, overflowY: 'auto', marginBottom: '20px' }}>
                    {carrito.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: '60px' }}>
                            <ShoppingCart size={48} style={{ margin: '0 auto 12px', opacity: 0.2 }} />
                            <p>El carrito está vacío</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '8px' }}>
                            {carrito.map(item => (
                                <div key={item.id} style={{ backgroundColor: 'white', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '13px', fontWeight: '500' }}>{item.nombre}</span>
                                        <button onClick={() => eliminarDelCarrito(item.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '6px' }}>
                                            <button onClick={() => actualizarCantidad(item.id, -1)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}><Minus size={12} /></button>
                                            <span style={{ fontSize: '13px', fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{item.cantidad}</span>
                                            <button onClick={() => actualizarCantidad(item.id, 1)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}><Plus size={12} /></button>
                                        </div>
                                        <span style={{ fontSize: '14px', fontWeight: 'bold' }}>S/ {(Number(item.precio_venta) * item.cantidad).toFixed(2)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '20px' }}>
                    {/* Selección de Tipo de Comprobante */}
                    <div style={{ marginBottom: '16px' }}>
                        <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>Tipo de Comprobante</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            <button 
                                onClick={() => setTipoComprobante('Boleta')}
                                style={{
                                    padding: '8px',
                                    borderRadius: '8px',
                                    border: '1px solid',
                                    borderColor: tipoComprobante === 'Boleta' ? '#2563eb' : '#e2e8f0',
                                    backgroundColor: tipoComprobante === 'Boleta' ? '#eff6ff' : 'white',
                                    color: tipoComprobante === 'Boleta' ? '#2563eb' : '#64748b',
                                    fontSize: '13px', fontWeight: 'bold', cursor: 'pointer'
                                }}
                            >
                                Boleta
                            </button>
                            <button 
                                onClick={() => setTipoComprobante('Factura')}
                                style={{
                                    padding: '8px',
                                    borderRadius: '8px',
                                    border: '1px solid',
                                    borderColor: tipoComprobante === 'Factura' ? '#2563eb' : '#e2e8f0',
                                    backgroundColor: tipoComprobante === 'Factura' ? '#eff6ff' : 'white',
                                    color: tipoComprobante === 'Factura' ? '#2563eb' : '#64748b',
                                    fontSize: '13px', fontWeight: 'bold', cursor: 'pointer'
                                }}
                            >
                                Factura
                            </button>
                        </div>
                    </div>

                    {/* Selección de Método de Pago */}
                    <div style={{ marginBottom: '20px' }}>
                        <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>Método de Pago</p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                            <button 
                                onClick={() => setMetodoPago('EFECTIVO')}
                                style={{
                                    padding: '10px 4px',
                                    borderRadius: '8px',
                                    border: '2px solid',
                                    borderColor: metodoPago === 'EFECTIVO' ? '#10b981' : '#f1f5f9',
                                    backgroundColor: metodoPago === 'EFECTIVO' ? '#ecfdf5' : 'white',
                                    color: metodoPago === 'EFECTIVO' ? '#065f46' : '#64748b',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                <Banknote size={18} />
                                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>Efectivo</span>
                            </button>
                            <button 
                                onClick={() => setMetodoPago('YAPE')}
                                style={{
                                    padding: '10px 4px',
                                    borderRadius: '8px',
                                    border: '2px solid',
                                    borderColor: metodoPago === 'YAPE' ? '#742284' : '#f1f5f9',
                                    backgroundColor: metodoPago === 'YAPE' ? '#f5f3ff' : 'white',
                                    color: metodoPago === 'YAPE' ? '#742284' : '#64748b',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                <Smartphone size={18} />
                                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>Yape</span>
                            </button>
                            <button 
                                onClick={() => setMetodoPago('PLIN')}
                                style={{
                                    padding: '10px 4px',
                                    borderRadius: '8px',
                                    border: '2px solid',
                                    borderColor: metodoPago === 'PLIN' ? '#00d1ce' : '#f1f5f9',
                                    backgroundColor: metodoPago === 'PLIN' ? '#ecfeff' : 'white',
                                    color: metodoPago === 'PLIN' ? '#0e7490' : '#64748b',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                <CreditCard size={18} />
                                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>Plin</span>
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
                        <span>Subtotal</span>
                        <span>S/ {total.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '24px', fontWeight: 'bold', color: '#1e293b' }}>
                        <span>Total</span>
                        <span style={{ color: '#2563eb' }}>S/ {total.toFixed(2)}</span>
                    </div>

                    <button 
                        onClick={procesarVenta}
                        disabled={carrito.length === 0}
                        className="btn-primary" 
                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '16px', fontSize: '16px' }}
                    >
                        <CreditCard size={20} /> Finalizar Venta
                    </button>
                </div>
            </div>

            {/* Modal de Éxito y Descarga */}
            {showSuccess && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
                }}>
                    <div className="card glass" style={{ width: '100%', maxWidth: '400px', padding: '30px', backgroundColor: '#ffffff', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#ecfdf5', color: '#10b981', marginBottom: '20px' }}>
                            <CheckCircle2 size={40} />
                        </div>
                        
                        <h2 style={{ marginBottom: '8px', color: '#111827' }}>¡Venta Exitosa!</h2>
                        <p style={{ color: '#6b7280', marginBottom: '24px', fontSize: '14px' }}>
                            La {tipoComprobante} <strong>#{ventaRealizada?.id}</strong> se ha registrado correctamente por un total de <strong>S/ {Number(ventaRealizada?.total).toFixed(2)}</strong>.
                        </p>

                        <div style={{ display: 'grid', gap: '12px' }}>
                            <p style={{ fontSize: '12px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 'bold' }}>Descargar Comprobante</p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <button 
                                    onClick={() => descargarComprobante('a4')}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        backgroundColor: 'white',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.2s'
                                    }}
                                >
                                    <FileText size={18} color="#64748b" />
                                    <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Formato A4</span>
                                </button>
                                <button 
                                    onClick={() => descargarComprobante('ticket')}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        backgroundColor: 'white',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.2s'
                                    }}
                                >
                                    <Ticket size={18} color="#64748b" />
                                    <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Formato Ticket</span>
                                </button>
                            </div>
                        </div>

                        <button 
                            onClick={() => setShowSuccess(false)}
                            style={{ 
                                marginTop: '30px', 
                                width: '100%', 
                                padding: '12px', 
                                borderRadius: '8px', 
                                backgroundColor: '#f1f5f9', 
                                border: 'none', 
                                color: '#475569', 
                                fontWeight: 'bold', 
                                cursor: 'pointer' 
                            }}
                        >
                            Nueva Venta
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Ventas;
