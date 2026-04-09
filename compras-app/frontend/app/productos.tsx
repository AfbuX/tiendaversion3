import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, Alert, Modal,
} from 'react-native';
import Menu from '../components/Menu';
import { API_URL } from '../constants/api';

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export default function ProductosScreen() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [form, setForm] = useState({ nombre: '', precio: '', stock: '' });

  const cargar = async () => {
    const res = await fetch(`${API_URL}/productos`);
    setProductos(await res.json());
  };

  useEffect(() => { cargar(); }, []);

  const abrirCrear = () => {
    setEditando(null);
    setForm({ nombre: '', precio: '', stock: '' });
    setModal(true);
  };

  const abrirEditar = (p: Producto) => {
    setEditando(p);
    setForm({ nombre: p.nombre, precio: String(p.precio), stock: String(p.stock) });
    setModal(true);
  };

  const guardar = async () => {
    if (!form.nombre || !form.precio || !form.stock) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }
    const method = editando ? 'PUT' : 'POST';
    const url = editando ? `${API_URL}/productos/${editando.id}` : `${API_URL}/productos`;
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: form.nombre, precio: Number(form.precio), stock: Number(form.stock) }),
    });
    setModal(false);
    cargar();
  };

  const eliminar = (id: number) => {
    Alert.alert('Confirmar', '¿Eliminar este producto?', [
      { text: 'Cancelar' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        await fetch(`${API_URL}/productos/${id}`, { method: 'DELETE' });
        cargar();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <Menu />
      <View style={styles.header}>
        <Text style={styles.title}>📦 Productos</Text>
        <TouchableOpacity style={styles.btnAdd} onPress={abrirCrear}>
          <Text style={styles.btnAddTxt}>+ Nuevo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={productos}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text style={styles.precio}>$ {Number(item.precio).toLocaleString('es-CO')}</Text>
              <View style={[styles.stockBadge, item.stock <= 5 ? styles.stockBajo : null]}>
                <Text style={styles.stockTxt}>Stock: {item.stock}</Text>
              </View>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.btnEdit} onPress={() => abrirEditar(item)}>
                <Text>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnDel} onPress={() => eliminar(item.id)}>
                <Text>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editando ? 'Editar' : 'Nuevo'} Producto</Text>
            <TextInput style={styles.input} placeholder="Nombre" value={form.nombre} onChangeText={(v) => setForm({ ...form, nombre: v })} />
            <TextInput style={styles.input} placeholder="Precio" value={form.precio} onChangeText={(v) => setForm({ ...form, precio: v })} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Stock" value={form.stock} onChangeText={(v) => setForm({ ...form, stock: v })} keyboardType="numeric" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: '#e5e7eb' }]} onPress={() => setModal(false)}>
                <Text style={{ color: '#374151' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={guardar}>
                <Text style={{ color: '#fff' }}>Guardar</Text>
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  btnAdd: { backgroundColor: '#2563eb', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  btnAddTxt: { color: '#fff', fontWeight: 'bold' },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  nombre: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  precio: { fontSize: 15, color: '#16a34a', fontWeight: '600', marginTop: 2 },
  stockBadge: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginTop: 4, alignSelf: 'flex-start' },
  stockBajo: { backgroundColor: '#fee2e2' },
  stockTxt: { fontSize: 12, color: '#374151' },
  actions: { flexDirection: 'row', gap: 8 },
  btnEdit: { backgroundColor: '#dbeafe', padding: 8, borderRadius: 8 },
  btnDel: { backgroundColor: '#fee2e2', padding: 8, borderRadius: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', borderRadius: 16, padding: 24, width: '90%', maxWidth: 400 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#1e293b' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12 },
  btn: { backgroundColor: '#2563eb', borderRadius: 8, padding: 12, alignItems: 'center' },
});