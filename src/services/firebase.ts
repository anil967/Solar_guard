import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

export const firebaseConfig = {
  apiKey: 'AIzaSyCfZYhqXM1EjKtoV1L8uw_6aPt_n2C8SX4',
  authDomain: 'solar-efficiency-monitor.firebaseapp.com',
  databaseURL:
    'https://solar-efficiency-monitor-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'solar-efficiency-monitor',
  storageBucket: 'solar-efficiency-monitor.firebasestorage.app',
  messagingSenderId: '135548781219',
  appId: '1:135548781219:web:2e1d2eaf919d1763c8b516',
}

export const SOLAR_LATEST_PATH = 'solar_monitoring/latest'
export const SOLAR_HISTORY_PATH = 'solar_monitoring/history'

const app = initializeApp(firebaseConfig)
export const database = getDatabase(app)
