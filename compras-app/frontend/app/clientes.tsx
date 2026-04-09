import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, Alert, Modal,
} from 'react-native';
import Menu from '../components/Menu';
import { API_URL } from '../constants/api';

interface Cliente {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
}

export default function ClientesScreen() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '' });

  const cargar = async () => {
    const res = await fetch(`${API_URL}/clientes`);
    setClientes(await res.json());
  };

  useEffect(() => { cargar(); }, []);

  const abrirCrear = () => {
    setEditando(null);
    setForm({ nombre: '', email: '', telefono: '' });
    setModal(true);
  };

  const abrirEditar = (c: Cliente) => {
    setEditando(c);
    setForm({ nombre: c.nombre, email: c.email, telefono: c.telefono });
    setModal(true);
  };

  const guardar = async () => {
    if (!form.nombre || !form.email) {
      Alert.alert('Error', 'Nombre y email son obligatorios');
      return;
    }
    const method = editando ? 'PUT' : 'POST';
    const url = editando ? `${API_URL}/clientes/${editando.id}` : `${API_URL}/clientes`;
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setModal(false);
    cargar();
  };

  const eliminar = (id: number) => {
    Alert.alert('Confirmar', '¿Eliminar este cliente?', [
      { text: 'Cancelar' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        await fetch(`${API_URL}/clientes/${id}`, { method: 'DELETE' });
        cargar();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <Menu />
      <View style={styles.header}>
        <Text style={styles.title}>👥 Clientes</Text>
        <TouchableOpacity style={styles.btnAdd} onPress={abrirCrear}>
          <Text style={styles.btnAddTxt}>+ Nuevo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={clientes}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text style={styles.info}>✉️ {item.email}</Text>
              <Text style={styles.info}>📞 {item.telefono}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.btnEdit} onPress={() => abrirEditar(item)}>
                <Text style={{ color: '#2563eb' }}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnDel} onPress={() => eliminar(item.id)}>
                <Text style={{ color: '#ef4444' }}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editando ? 'Editar' : 'Nuevo'} Cliente</Text>
            <TextInput style={styles.input} placeholder="Nombre" value={form.nombre} onChangeText={(v) => setForm({ ...form, nombre: v })} />
            <TextInput style={styles.input} placeholder="Email" value={form.email} onChangeText={(v) => setForm({ ...form, email: v })} autoCapitalize="none" keyboardType="email-address" />
            <TextInput style={styles.input} placeholder="Teléfono" value={form.telefono} onChangeText={(v) => setForm({ ...form, telefono: v })} keyboardType="phone-pad" />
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
  info: { fontSize: 13, color: '#64748b', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  btnEdit: { backgroundColor: '#dbeafe', padding: 8, borderRadius: 8 },
  btnDel: { backgroundColor: '#fee2e2', padding: 8, borderRadius: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', borderRadius: 16, padding: 24, width: '90%', maxWidth: 400 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#1e293b' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12 },
  btn: { backgroundColor: '#2563eb', borderRadius: 8, padding: 12, alignItems: 'center' },
});