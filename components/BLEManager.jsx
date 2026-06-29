import { BleManager } from 'react-native-ble-plx'
import { PermissionsAndroid, Platform } from 'react-native'

let manager = null

const getManager = () => {
  if (!manager) {
    manager = new BleManager()
  }
  return manager
}

export const requestPermissions = async () => {
  if (Platform.OS === 'android') {
    await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ])
  }
}

export const scanDevices = (onDeviceFound, onError) => {
  getManager().startDeviceScan(null, null, (error, device) => {
    if (error) {
      onError?.(error)
      return
    }
    if (device && device.name) {
      onDeviceFound(device)
    }
  })
}

export const stopScan = () => {
  getManager().stopDeviceScan()
}

export const connectToDevice = async (device) => {
  const connected = await device.connect()
  await connected.discoverAllServicesAndCharacteristics()
  return connected
}