declare global {
  interface Window {
    ws: WebSocket;
  }
}

export function connectWebSocket(): WebSocket {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${window.location.host}/ws`;
  
  const ws = new WebSocket(wsUrl);
  
  ws.onopen = () => {
    console.log('Connected to WebSocket');
  };
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log('WebSocket message:', data);
    
    // Handle different message types
    if (data.type === 'seat_status_update') {
      // Trigger custom event for components to listen to
      window.dispatchEvent(new CustomEvent('seatStatusUpdate', { detail: data }));
    }
  };
  
  ws.onclose = () => {
    console.log('Disconnected from WebSocket');
    // Attempt to reconnect after 3 seconds
    setTimeout(() => {
      if (window.ws.readyState === WebSocket.CLOSED) {
        window.ws = connectWebSocket();
      }
    }, 3000);
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
  
  // Store WebSocket instance globally for easy access
  window.ws = ws;
  
  return ws;
}

export function simulateSensorUpdate(seatId: number, occupancyStatus: boolean) {
  if (window.ws && window.ws.readyState === WebSocket.OPEN) {
    window.ws.send(JSON.stringify({
      type: 'sensor_update',
      seatId,
      occupancyStatus,
    }));
  }
}
