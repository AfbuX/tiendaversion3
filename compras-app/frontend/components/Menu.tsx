import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function Menu() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/home')}>
        <Text style={styles.txt}>🏠 Home</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/clientes')}>
        <Text style={styles.txt}>👥 Clientes</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/productos')}>
        <Text style={styles.txt}>📦 Productos</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/compras')}>
        <Text style={styles.txt}>🛒 Compras</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  btn: {
    backgroundColor: '#1d4ed8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  txt: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});