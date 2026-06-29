import { FlatList, StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React from 'react'

const DeviceList = ({ devices, selectedDevice, onSelect }) => {
  return (
    <View style={styles.container}>
      {devices.length === 0 ? (
        <Text style={styles.emptyText}>No devices found yet. Press Scan!</Text>
      ) : (
        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.item,
                selectedDevice?.id === item.id && styles.selectedItem,
              ]}
              onPress={() => onSelect(item)}
            >
              <Text style={styles.itemText}>{item.name}</Text>
              <Text style={styles.itemId}>{item.id}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  )
}

export default DeviceList

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 22,
    width: '80%',
    backgroundColor: '#151B54',
    marginTop: 40,
    marginLeft: '10%',
    borderRadius: 12,
  },
  emptyText: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  item: {
    padding: 10,
    height: 54,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'center',
  },
  selectedItem: {
    borderColor: '#FF8C00',
  },
  itemText: {
    fontSize: 18,
    color: '#FFFFFF',
  },
  itemId: {
    fontSize: 11,
    color: '#aaa',
  },
})