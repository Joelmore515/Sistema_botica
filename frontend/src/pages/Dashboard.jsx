import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, AlertCircle, TrendingUp } from 'lucide-react';
import axios from 'axios';

const StatCard = ({ icon, label, value, color }) => (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '12px',
            backgroundColor: `${color}20`,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            {icon}
        </div>
        <div>
            <p style={{ color: '#6b7280', fontSize: '14px' }}>{label}</p>
            <h2 style={{ fontSize: '24px' }}>{value}</h2>
        </div>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        ventasDia: 0,
        ventasMes: 0,
        productosCatalogo: 0,
        alertasStock: 0
    });
    const [ventasRecientes, setVentasRecientes] = useState([]);
    const [productosTop, setProductosTop] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const resProductos = await axios.get('http://localhost:3000/api/productos?page=1&limit=1');
                const totalProductos = resProductos.data.total || 0;

                const resAlertas = await axios.get('http://localhost:3000/api/productos/alertas');
                const totalAlertas = resAlertas.data.total_alertas || 0;

                const resVentas = await axios.get('http://localhost:3000/api/ventas/historial');
                const ventas = resVentas.data || [];

                const hoy = new Date();
                const inicioDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
                const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

                let ventasDia = 0;
                let ventasMes = 0;
                const productosContador = {};

                ventas.forEach(venta => {
                    const fechaVenta = new Date(venta.createdAt);
                    if (fechaVenta >= inicioDia) {
                        ventasDia += Number(venta.total);
                    }
                    if (fechaVenta >= inicioMes) {
                        ventasMes += Number(venta.total);
                    }

                    if (venta.detalles) {
                        venta.detalles.forEach(detalle => {
                            const nombre = detalle.producto?.nombre || 'Producto Desconocido';
                            if (!productosContador[nombre]) {
                                productosContador[nombre] = 0;
                            }
                            productosContador[nombre] += detalle.cantidad;
                        });
                    }
                });

                const topProductos = Object.entries(productosContador)
                    .map(([nombre, cantidad]) => ({ nombre, cantidad }))
                    .sort((a, b) => b.cantidad - a.cantidad)
                    .slice(0, 5);

                setStats({
                    ventasDia,
                    ventasMes,
                    productosCatalogo: totalProductos,
                    alertasStock: totalAlertas
                });

                setVentasRecientes(ventas.slice(0, 5));
                setProductosTop(topProductos);

            } catch (error) {
                console.error("Error fetching dashboard data", error);
            }
            setLoading(false);
        };

        fetchDashboardData();
    }, []);
    return (
        <div>
            <h1 style={{ marginBottom: '24px' }}>Panel de Control</h1>

            {loading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
                    Cargando métricas...
                </div>
            ) : (
                <>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '24px',
                        marginBottom: '32px'
                    }}>
                        <StatCard
                            icon={<ShoppingCart size={28} />}
                            label="Ventas del Día"
                            value={`S/ ${stats.ventasDia.toFixed(2)}`}
                            color="#2563eb"
                        />
                        <StatCard
                            icon={<Package size={28} />}
                            label="Productos en Catálogo"
                            value={stats.productosCatalogo}
                            color="#10b981"
                        />
                        <StatCard
                            icon={<AlertCircle size={28} />}
                            label="Alertas de Stock"
                            value={stats.alertasStock}
                            color="#ef4444"
                        />
                        <StatCard
                            icon={<TrendingUp size={28} />}
                            label="Ventas del Mes"
                            value={`S/ ${stats.ventasMes.toFixed(2)}`}
                            color="#f59e0b"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                        <div className="card">
                            <h3>Ventas Recientes</h3>
                            <div style={{ marginTop: '16px' }}>
                                {ventasRecientes.length === 0 ? (
                                    <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
                                        No hay ventas registradas el día de hoy.
                                    </div>
                                ) : (
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid #e5e7eb', textAlign: 'left', color: '#6b7280', fontSize: '14px' }}>
                                                <th style={{ padding: '12px 0' }}>ID</th>
                                                <th style={{ padding: '12px 0' }}>Fecha</th>
                                                <th style={{ padding: '12px 0' }}>Comprobante</th>
                                                <th style={{ padding: '12px 0', textAlign: 'right' }}>Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {ventasRecientes.map(venta => (
                                                <tr key={venta.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                    <td style={{ padding: '12px 0', fontSize: '14px', fontWeight: 'bold' }}>#{venta.id}</td>
                                                    <td style={{ padding: '12px 0', fontSize: '14px' }}>{new Date(venta.createdAt).toLocaleDateString()}</td>
                                                    <td style={{ padding: '12px 0', fontSize: '14px' }}>{venta.tipo_comprobante === 'BOLETA' ? 'Boleta' : 'Factura'}</td>
                                                    <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 'bold' }}>S/ {Number(venta.total).toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                        <div className="card">
                            <h3>Productos más Vendidos</h3>
                            <div style={{ marginTop: '16px' }}>
                                {productosTop.length === 0 ? (
                                    <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
                                        No hay datos suficientes.
                                    </div>
                                ) : (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                        {productosTop.map((item, index) => (
                                            <li key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                                                <span style={{ fontSize: '14px', color: '#374151' }}>{item.nombre}</span>
                                                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#2563eb' }}>{item.cantidad} u.</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Dashboard;
