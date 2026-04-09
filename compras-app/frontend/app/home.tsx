import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import Menu from '../components/Menu';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Menu />
      <View style={styles.content}>
        <Text style={styles.title}>Bienvenido al Sistema de Compras</Text>
        <Text style={styles.subtitle}>Selecciona una opción del menú</Text>

        <View style={styles.grid}>
          <TouchableOpacity style={styles.card} onPress={() => router.push('/clientes')}>
            <Text style={styles.icon}>👥</Text>
            <Text style={styles.cardTitle}>Clientes</Text>
            <Text style={styles.cardDesc}>Gestionar clientes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.card} onPress={() => router.push('/productos')}>
            <Text style={styles.icon}>📦</Text>
            <Text style={styles.cardTitle}>Productos</Text>
            <Text style={styles.cardDesc}>Gestionar inventario</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.card, styles.cardPrimary]} onPress={() => router.push('/compras')}>
            <Text style={styles.icon}>🛒</Text>
            <Text style={[styles.cardTitle, { color: '#fff' }]}>Nueva Compra</Text>
            <Text style={[styles.cardDesc, { color: '#bfdbfe' }]}>Registrar venta</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1e293b', marginTop: 20, textAlign: 'center' },
  subtitle: { color: '#64748b', textAlign: 'center', marginBottom: 30 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 24,
    alignItems: 'center', width: 150,
    shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  cardPrimary: { backgroundColor: '#2563eb' },
  icon: { fontSize: 36, marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#1e293b' },
  cardDesc: { fontSize: 12, color: '#64748b', marginTop: 4, textAlign: 'center' },
});