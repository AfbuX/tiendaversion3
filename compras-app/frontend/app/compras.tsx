// Esta es la pantalla más importante. Permite seleccionar cliente, agregar productos con cantidades y registrar la compra.


import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, FlatList,
  StyleSheet, Alert, ScrollView, Modal, TextInput,
} from 'react-native';
import Menu from '../components/Menu';
import { API_URL } from '../constants/api';

interface Cliente { id: number; nombre: string; }
interface Producto { id: number; nombre: string; precio: number; stock: number; }
interface ItemCarrito { producto: Producto; cantidad: number; }
interface Compra { id: number; fecha: string; total: number; cliente_nombre: string; }

export default function ComprasScreen() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [compras, setCompras] = useState<Compra[]>([]);
  const [clienteId, setClienteId] = useState<number | null>(null);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [modalProducto, setModalProducto] = useState(false);
  const [cantidadTmp, setCantidadTmp] = useState('1');
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);

  const cargar = async () => {
    const [c, p, comp] = await Promise.all([
      fetch(`${API_URL}/clientes`).then(r => r.json()),
      fetch(`${API_URL}/productos`).then(r => r.json()),
      fetch(`${API_URL}/compras`).then(r => r.json()),
    ]);
    setClientes(c);
    setProductos(p);
    setCompras(comp);
  };

  useEffect(() => { cargar(); }, []);

  const agregarAlCarrito = (producto: Producto) => {
    setProductoSeleccionado(producto);
    setCantidadTmp('1');
    setModalProducto(true);
  };

  const confirmarAgregar = () => {
    if (!productoSeleccionado) return;
    const cant = Number(cantidadTmp);
    if (cant <= 0 || cant > productoSeleccionado.stock) {
      Alert.alert('Error', `Cantidad inválida. Stock disponible: ${productoSeleccionado.stock}`);
      return;
    }
    const existe = carrito.find(i => i.producto.id === productoSeleccionado.id);
    if (existe) {
      setCarrito(carrito.map(i =>
        i.producto.id === productoSeleccionado.id ? { ...i, cantidad: i.cantidad + cant } : i
      ));
    } else {
      setCarrito([...carrito, { producto: productoSeleccionado, cantidad: cant }]);
    }
    setModalProducto(false);
  };

  const quitarDelCarrito = (id: number) => {
    setCarrito(carrito.filter(i => i.producto.id !== id));
  };

  const totalCompra = carrito.reduce((sum, i) => sum + i.producto.precio * i.cantidad, 0);

  const registrarCompra = async () => {
    if (!clienteId) { Alert.alert('Error', 'Selecciona un cliente'); return; }
    if (carrito.length === 0) { Alert.alert('Error', 'Agrega al menos un producto'); return; }

    const res = await fetch(`${API_URL}/compras`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cliente_id: clienteId,
        items: carrito.map(i => ({ producto_id: i.producto.id, cantidad: i.cantidad })),
      }),
    });
    const data = await res.json();
    if (data.success) {
      Alert.alert('✅ Compra registrada', `Total: $${Number(data.total).toLocaleString('es-CO')}`);
      setCarrito([]);
      setClienteId(null);
      cargar();
    } else {
      Alert.alert('Error', data.error);
    }
  };

  return (
    <View style={styles.container}>
      <Menu />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* FORMULARIO DE COMPRA */}
        <View style={styles.seccion}>
          <Text style={styles.seccionTitle}>🛒 Nueva Compra</Text>

          {/* Selector de cliente */}
          <Text style={styles.label}>Cliente:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {clientes.map(c => (
              <TouchableOpacity
                key={c.id}
                style={[styles.chipCliente, clienteId === c.id && styles.chipActivo]}
                onPress={() => setClienteId(c.id)}
              >
                <Text style={[styles.chipTxt, clienteId === c.id && { color: '#fff' }]}>{c.nombre}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Lista de productos disponibles */}
          <Text style={styles.label}>Agregar Productos:</Text>
          {productos.map(p => (
            <TouchableOpacity
              key={p.id}
              style={[styles.productoRow, p.stock === 0 && { opacity: 0.4 }]}
              onPress={() => p.stock > 0 && agregarAlCarrito(p)}
              disabled={p.stock === 0}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.productoNombre}>{p.nombre}</Text>
                <Text style={styles.productoPrecio}>$ {Number(p.precio).toLocaleString('es-CO')} | Stock: {p.stock}</Text>
              </View>
              <Text style={{ fontSize: 22 }}>➕</Text>
            </TouchableOpacity>
          ))}

          {/* Carrito */}
          {carrito.length > 0 && (
            <View style={styles.carrito}>
              <Text style={styles.carritoTitle}>🧾 Carrito</Text>
              {carrito.map(item => (
                <View key={item.producto.id} style={styles.carritoItem}>
                  <Text style={{ flex: 1, fontSize: 14 }}>{item.producto.nombre} x{item.cantidad}</Text>
                  <Text style={styles.itemTotal}>
                    $ {(item.producto.precio * item.cantidad).toLocaleString('es-CO')}
                  </Text>
                  <TouchableOpacity onPress={() => quitarDelCarrito(item.producto.id)}>
                    <Text style={{ color: '#ef4444', marginLeft: 8 }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValor}>$ {totalCompra.toLocaleString('es-CO')}</Text>
              </View>
              <TouchableOpacity style={styles.btnComprar} onPress={registrarCompra}>
                <Text style={styles.btnComprarTxt}>✅ Registrar Compra</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* HISTORIAL DE COMPRAS */}
        <View style={styles.seccion}>
          <Text style={styles.seccionTitle}>📋 Historial de Compras</Text>
          {compras.map(c => (
            <View key={c.id} style={styles.historialItem}>
              <Text style={styles.historialCliente}>#{c.id} — {c.cliente_nombre}</Text>
              <Text style={styles.historialFecha}>{new Date(c.fecha).toLocaleDateString('es-CO')}</Text>
              <Text style={styles.historialTotal}>$ {Number(c.total).toLocaleString('es-CO')}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Modal cantidad */}
      <Modal visible={modalProducto} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>¿Cuántas unidades?</Text>
            <Text style={{ color: '#64748b', marginBottom: 12 }}>{productoSeleccionado?.nombre}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={cantidadTmp}
              onChangeText={setCantidadTmp}
              placeholder="Cantidad"
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: '#e5e7eb' }]} onPress={() => setModalProducto(false)}>
                <Text style={{ color: '#374151' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={confirmarAgregar}>
                <Text style={{ color: '#fff' }}>Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  seccion: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  seccionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  chipCliente: { backgroundColor: '#e5e7eb', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipActivo: { backgroundColor: '#2563eb' },
  chipTxt: { color: '#374151', fontWeight: '600' },
  productoRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 10, padding: 12, marginBottom: 8 },
  productoNombre: { fontSize: 15, fontWeight: '600', color: '#1e293b' },
  productoPrecio: { fontSize: 13, color: '#64748b', marginTop: 2 },
  carrito: { backgroundColor: '#eff6ff', borderRadius: 12, padding: 14, marginTop: 16 },
  carritoTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#1e40af' },
  carritoItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  itemTotal: { fontSize: 14, fontWeight: '600', color: '#16a34a' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: '#bfdbfe', paddingTop: 10, marginTop: 6 },
  totalLabel: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  totalValor: { fontSize: 18, fontWeight: 'bold', color: '#16a34a' },
  btnComprar: { backgroundColor: '#16a34a', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 12 },
  btnComprarTxt: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  historialItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#f1f5f9' },
  historialCliente: { flex: 1, fontSize: 14, fontWeight: '600', color: '#1e293b' },
  historialFecha: { fontSize: 12, color: '#64748b' },
  historialTotal: { fontSize: 14, fontWeight: 'bold', color: '#16a34a', marginLeft: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', borderRadius: 16, padding: 24, width: '90%', maxWidth: 400 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, color: '#1e293b' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12 },
  btn: { backgroundColor: '#2563eb', borderRadius: 8, padding: 12, alignItems: 'center' },
});