import { createContext, useContext, useEffect, useState } from 'react';
import { connectWebSocket, disconnectWebSocket } from '../services/api.js';

// Kết nối WS /ws một lần cho cả app (sau khi đăng nhập; auth bằng ticket
// dùng-một-lần qua POST /api/ws/ticket — không đưa JWT lên URL):
// status 'online'/'offline' + sự kiện realtime mới nhất (events, safety, cry...).
const RobotContext = createContext({ status: 'offline', lastEvent: null });

export function RobotProvider({ children }) {
  const [status, setStatus] = useState('offline');
  const [lastEvent, setLastEvent] = useState(null);

  useEffect(() => {
    connectWebSocket(
      (evt) => setLastEvent(evt),
      (s) => setStatus(s),
    );
    return () => disconnectWebSocket();
  }, []);

  return (
    <RobotContext.Provider value={{ status, lastEvent }}>{children}</RobotContext.Provider>
  );
}

export function useRobot() {
  return useContext(RobotContext);
}
