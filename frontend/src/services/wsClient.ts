import { API_CONFIG } from './apiClient';

export type WsEventType =
  | 'monitor.check_completed'
  | 'incident.opened'
  | 'incident.resolved'
  | 'monitor.status_changed';

export interface WsEventPayload<T = unknown> {
  event: WsEventType;
  timestamp: string;
  data: T;
}

type Listener = (payload: WsEventPayload) => void;

/**
 * WebSocket client abstraction prepared for future real-time backend updates.
 * When VITE_USE_MOCK_DATA is true, no live socket connection is opened.
 */
class DevPulseWebSocketClient {
  private socket: WebSocket | null = null;
  private listeners = new Set<Listener>();

  connect(): void {
    if (API_CONFIG.useMockData || !API_CONFIG.wsURL || this.socket) return;
    try {
      const token = localStorage.getItem('devpulse_auth_token');
      const url = token ? `${API_CONFIG.wsURL}?token=${encodeURIComponent(token)}` : API_CONFIG.wsURL;
      this.socket = new WebSocket(url);
      this.socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as WsEventPayload;
          this.listeners.forEach((cb) => cb(parsed));
        } catch {
          // Ignore malformed frames
        }
      };
      this.socket.onclose = () => {
        this.socket = null;
      };
    } catch {
      this.socket = null;
    }
  }

  disconnect(): void {
    this.socket?.close();
    this.socket = null;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const wsClient = new DevPulseWebSocketClient();
