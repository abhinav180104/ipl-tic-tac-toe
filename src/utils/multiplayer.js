import Peer from 'peerjs';

const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const PEER_CONFIG = {
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  },
};

export function generateRoomCode(length = 5) {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  }
  return out;
}

export function toPeerId(code) {
  return `iplgrid-${String(code || '').trim().toUpperCase()}`;
}

export function serializeOnlineState({ board, cells, currentTurn, gameResult, scores, preset }) {
  return {
    rowIds: board.rowCriteria.map((c) => c.id),
    colIds: board.colCriteria.map((c) => c.id),
    cells: cells.map((cell) =>
      cell ? { owner: cell.owner, playerId: cell.player.id } : null
    ),
    currentTurn,
    gameResult,
    scores,
    preset,
  };
}

export function hydrateOnlineState(payload, criteriaById, playerById) {
  return {
    board: {
      rowCriteria: payload.rowIds.map((id) => criteriaById.get(id)).filter(Boolean),
      colCriteria: payload.colIds.map((id) => criteriaById.get(id)).filter(Boolean),
    },
    cells: payload.cells.map((cell) =>
      cell
        ? {
            owner: cell.owner,
            player: playerById.get(cell.playerId) || { id: cell.playerId, name: cell.playerId },
          }
        : null
    ),
    currentTurn: payload.currentTurn,
    gameResult: payload.gameResult,
    scores: payload.scores,
    preset: payload.preset,
  };
}

export function createHostSession({
  onRoomReady,
  onGuestConnected,
  onMessage,
  onDisconnect,
  onError,
}) {
  const code = generateRoomCode();
  const peer = new Peer(toPeerId(code), PEER_CONFIG);
  let activeConn = null;
  let destroyed = false;

  peer.on('open', () => {
    if (!destroyed) onRoomReady?.(code);
  });

  peer.on('connection', (conn) => {
    if (activeConn && activeConn.open) {
      conn.on('open', () => {
        conn.send({ type: 'ROOM_FULL' });
        setTimeout(() => conn.close(), 100);
      });
      return;
    }

    activeConn = conn;
    conn.on('open', () => {
      if (!destroyed) onGuestConnected?.();
    });
    conn.on('data', (data) => {
      if (!destroyed) onMessage?.(data);
    });
    conn.on('close', () => {
      if (!destroyed) {
        activeConn = null;
        onDisconnect?.();
      }
    });
    conn.on('error', (err) => {
      if (!destroyed) onError?.(err?.message || 'Connection error.');
    });
  });

  peer.on('error', (err) => {
    if (!destroyed) onError?.(err?.message || 'Failed to create room.');
  });

  return {
    code,
    send(msg) {
      if (activeConn && activeConn.open) {
        activeConn.send(msg);
      }
    },
    destroy() {
      destroyed = true;
      try {
        activeConn?.close();
      } catch {}
      try {
        peer.destroy();
      } catch {}
    },
  };
}

export function joinGuestSession({
  code,
  onConnected,
  onMessage,
  onDisconnect,
  onError,
}) {
  const normalized = String(code || '').trim().toUpperCase();
  const peer = new Peer(PEER_CONFIG);
  let conn = null;
  let destroyed = false;

  peer.on('open', () => {
    if (destroyed) return;
    conn = peer.connect(toPeerId(normalized), { reliable: true });

    conn.on('open', () => {
      if (!destroyed) onConnected?.(normalized);
    });
    conn.on('data', (data) => {
      if (destroyed) return;
      if (data?.type === 'ROOM_FULL') {
        onError?.('This room already has two players.');
        return;
      }
      onMessage?.(data);
    });
    conn.on('close', () => {
      if (!destroyed) onDisconnect?.();
    });
    conn.on('error', (err) => {
      if (!destroyed) onError?.(err?.message || 'Connection error.');
    });
  });

  peer.on('error', (err) => {
    if (!destroyed) {
      const msg =
        err?.type === 'peer-unavailable'
          ? `Room "${normalized}" not found. Check the code and try again.`
          : err?.message || 'Failed to join room.';
      onError?.(msg);
    }
  });

  return {
    code: normalized,
    send(msg) {
      if (conn && conn.open) {
        conn.send(msg);
      }
    },
    destroy() {
      destroyed = true;
      try {
        conn?.close();
      } catch {}
      try {
        peer.destroy();
      } catch {}
    },
  };
}
