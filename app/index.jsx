import React, { useState, useEffect, useRef } from 'react'
import { StyleSheet, Text, View, TouchableOpacity, Alert, AppState } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { encode as btoa } from 'base-64'
import DeviceList from '../components/DeviceList'
import JoystickController from '../components/JoystickController'
import {
  requestPermissions,
  scanDevices,
  stopScan,
  connectToDevice,
} from '../components/BLEManager'

const SERVICE_UUID = '12345678-1234-1234-1234-123456789abc'
const CHARACTERISTIC_UUID = 'abcd1234-ab12-ab12-ab12-abcdef123456'

const CarController = () => {
  const [devices, setDevices] = useState([])
  const [scanning, setScanning] = useState(false)
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [connecting, setConnecting] = useState(false)
  const [connectedDevice, setConnectedDevice] = useState(null)

  const connectedDeviceRef = useRef(null)

  useEffect(() => {
    requestPermissions()
    return () => stopScan()
  }, [])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        connectedDeviceRef.current?.cancelConnection()
      }
    })
    return () => subscription.remove()
  }, [])

  const handleScan = () => {
    setDevices([])
    setSelectedDevice(null)
    setScanning(true)
    scanDevices(
      (device) => {
        setDevices((prev) => {
          if (prev.find((d) => d.id === device.id)) return prev
          return [...prev, device]
        })
      },
      (error) => {
        console.log('Scan error:', error)
        setScanning(false)
      }
    )
    setTimeout(() => {
      stopScan()
      setScanning(false)
    }, 10000)
  }

  const handleConnect = async () => {
    if (!selectedDevice) {
      Alert.alert('No device selected', 'Please select a device from the list first.')
      return
    }
    try {
      setConnecting(true)
      const device = await connectToDevice(selectedDevice)
      connectedDeviceRef.current = device
      setConnectedDevice(device)
      Alert.alert('Connected!', `Successfully connected to ${selectedDevice.name}`)
    } catch (e) {
      Alert.alert('Connection failed', e.message)
    } finally {
      setConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      await connectedDeviceRef.current?.cancelConnection()
    } catch (e) {
      console.log('Disconnect error:', e)
    }
    connectedDeviceRef.current = null
    setConnectedDevice(null)
    setDevices([])
    setSelectedDevice(null)
  }

  const sendCommand = async (message) => {
    const device = connectedDeviceRef.current
    if (!device) return
    try {
      const encoded = btoa(message)
      await device.writeCharacteristicWithResponseForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        encoded
      )
    } catch (e) {
      console.log('Send error:', e)
    }
  }

  const lastSendTime = useRef(0)

  const handleMove = (data) => {
    const now = Date.now()
    if (now - lastSendTime.current < 100) return
    lastSendTime.current = now
    const x = Math.round(data.x * 255)
    const y = Math.round(-data.y * 255)
    sendCommand(`x:${x},y:${y}`)
  }

  const handleStop = () => {
    sendCommand('x:0.00,y:0.00')
  }

  if (connectedDevice) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.joystickHeader}>
          <Text style={styles.connectedText}>
            Connected to {connectedDevice.name ?? 'ESP32'}
          </Text>
          <TouchableOpacity style={styles.disconnectButton} onPress={handleDisconnect}>
            <Text style={styles.disconnectText}>Disconnect</Text>
          </TouchableOpacity>
        </View>
        <JoystickController onMove={handleMove} onStop={handleStop} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.connectText}>Find and connect to a device</Text>
      <View style={styles.buttonBox}>
        <TouchableOpacity style={styles.button} onPress={handleScan}>
          <Text style={styles.buttonText}>
            {scanning ? 'Scanning...' : 'Scan'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, !selectedDevice && styles.buttonDisabled]}
          onPress={handleConnect}
          disabled={!selectedDevice || connecting}
        >
          <Text style={styles.buttonText}>
            {connecting ? 'Connecting...' : 'Connect'}
          </Text>
        </TouchableOpacity>
      </View>
      <DeviceList
        devices={devices}
        selectedDevice={selectedDevice}
        onSelect={setSelectedDevice}
      />
    </SafeAreaView>
  )
}

export default CarController

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A4FBF',
    justifyContent: 'flex-start',
    paddingVertical: 40,
  },
  connectText: {
    color: '#FF8C00',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  buttonBox: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    gap: 16,
    marginTop: 24,
  },
  button: {
    backgroundColor: '#FF8C00',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    width: '37.5%',
  },
  buttonDisabled: {
    backgroundColor: '#cc7000',
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  joystickHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  connectedText: {
    color: '#FF8C00',
    fontSize: 16,
    fontWeight: '700',
  },
  disconnectButton: {
    backgroundColor: '#cc2200',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  disconnectText: {
    color: '#fff',
    fontWeight: '700',
  },
})