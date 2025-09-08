import {Action, type ClientAction, Direction, HintModel, ServerMessage} from './models';

// Simple WebSocket wrapper with optional mock fallback
export class GameSocket {
  private ws?: WebSocket;
  private url: string;
  private listeners: Set<(msg: ServerMessage) => void> = new Set();

  constructor(url = import.meta.env.VITE_URL_WS as string) {
    this.url = url;
    this.connect();
  }

  onMessage(cb: (msg: ServerMessage) => void) {
    this.listeners.add(cb);
    console.log('Registered listener, total:', this.listeners.size);
    return () => this.listeners.delete(cb);
  }

  private emit(msg: ServerMessage) {
    this.listeners.forEach((l) => l(msg));
  }

  private connect() {
    try {
      this.ws = new WebSocket(this.url);
      this.ws.onmessage = (ev) => {
        try {
          const parsed = JSON.parse(ev.data as string) as ServerMessage;
          this.emit(parsed);
        } catch {
          this.emit({ channel: 'error', message: 'Invalid server message' });
        }
      };
      this.ws.onerror = () => this.emit({ channel: 'error', message: 'WebSocket error' });
      this.ws.onclose = () => {
        // simple retry
        setTimeout(() => this.connect(), 1500);
      };
    } catch {
      this.emit({ channel: 'error', message: 'Failed to connect WebSocket' });
    }
  }

  private send(action: ClientAction) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(action));
    } else {
      this.emit({ channel: 'error', message: 'Socket not connected' });
    }
  }

  // Public API
  startGame(size?: number) {
    this.send({ channel: Action.Start, size });
  }
  restart() {
    this.send({ channel: Action.Restart });
  }
  move(direction: Direction) {
    this.send({ channel: Action.Move, direction });
  }
  hint(model: HintModel) {
    this.send({ channel: Action.Hint, model });
  }
}

export const defaultSocket = new GameSocket();
