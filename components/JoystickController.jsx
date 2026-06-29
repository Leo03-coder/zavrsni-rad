import React from 'react'
import { View, StyleSheet } from 'react-native'
import { AxisPad } from '@fustaro/react-native-axis-pad'

const JoystickController = ({ onMove, onStop }) => {
  const handleTouch = (event) => {
    if (event.eventType === 'pan') {
      onMove?.({ x: event.ratio.x, y: event.ratio.y })
    } else if (event.eventType === 'end') {
      onStop?.()
    }
  }

  return (
    <View style={styles.container}>
      <AxisPad
        onTouchEvent={handleTouch}
        size={250}
        padBackgroundStyle={styles.pad}
        stickStyle={styles.stick}
        controlStyle={styles.control}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pad: {
    backgroundColor: '#FFA500',
    borderRadius: 125,
  },
  stick: {
    backgroundColor: '#cc6600',
    borderRadius: 50,
  },
  control: {
    backgroundColor: '#ff8c00',
  },
})

export default JoystickController