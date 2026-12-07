export type RoomVisibility = 'public' | 'private';

export interface RoomMember {
  id: string; // Socket ID or permanent User ID
  name: string;
  agent?: string; // Valorant agent UUID
  role: 'leader' | 'strategist' | 'member';
  color: string; // Tactical cursor / ping color
  joinedAt: number;
}

export interface BaseCanvasElement {
  id: string;
  mapId: string;
  type: 'draw' | 'line' | 'arrow' | 'circle' | 'ping' | 'text';
  color: string;
  strokeWidth: number;
  opacity?: number;
}

export interface DrawElement extends BaseCanvasElement {
  type: 'draw';
  points: number[];
}

export interface LineElement extends BaseCanvasElement {
  type: 'line';
  points: [number, number, number, number];
}

export interface ArrowElement extends BaseCanvasElement {
  type: 'arrow';
  points: [number, number, number, number];
  pointerLength?: number;
  pointerWidth?: number;
}

export interface CircleElement extends BaseCanvasElement {
  type: 'circle';
  x: number;
  y: number;
  radius: number;
}

export interface PingElement extends BaseCanvasElement {
  type: 'ping';
  x: number;
  y: number;
  label?: string;
  imageUrl?: string;
  ownerId?: string;
  pingType?: 'danger' | 'move' | 'utility' | 'warning' | 'info';
}

export interface TextElement extends BaseCanvasElement {
  type: 'text';
  x: number;
  y: number;
  text: string;
  fontSize: number;
}

export type CanvasElement =
  | DrawElement
  | LineElement
  | ArrowElement
  | CircleElement
  | PingElement
  | TextElement;

export interface Room {
  id: string; // Unique room code e.g. "STRAT-8K9P"
  name: string;
  description?: string;
  mapId?: string; // e.g. "ascent"
  visibility: RoomVisibility;
  maxParticipants: number;
  createdAt: number;
  hostId: string;
  members: RoomMember[];
  elements: CanvasElement[];
}

export interface PublicRoomSummary {
  id: string;
  name: string;
  description?: string;
  mapId?: string;
  maxParticipants: number;
  createdAt: number;
  memberCount: number;
}

// Client -> Server Events
export interface ClientToServerEvents {
  get_public_rooms: (
    callback: (response: { rooms: PublicRoomSummary[] }) => void
  ) => void;

  create_room: (
    data: {
      name: string;
      description?: string;
      mapId?: string;
      visibility?: RoomVisibility;
      maxParticipants?: number;
      userName: string;
    },
    callback: (response: { success: boolean; room?: Room; error?: string }) => void
  ) => void;

  join_room: (
    data: {
      roomId: string;
      userName: string;
    },
    callback: (response: { success: boolean; room?: Room; error?: string }) => void
  ) => void;

  leave_room: (data: { roomId: string }) => void;
  select_map: (data: { roomId: string; mapId: string }) => void;
  select_agent: (
    data: {
      roomId: string;
      agentId: string | null;
      agentIcon: string | null;
      x: number;
      y: number;
    },
    callback: (response: { success: boolean; error?: string }) => void
  ) => void;
  select_agent_ability: (
    data: {
      roomId: string;
      agentId: string;
      abilitySlot: string;
      abilityName: string;
      abilityIcon: string | null;
      x: number;
      y: number;
    },
    callback: (response: { success: boolean; error?: string }) => void
  ) => void;
  cursor_move: (data: { roomId: string; x: number; y: number }) => void;
  cursor_leave: (data: { roomId: string }) => void;

  // Real-time collaborative whiteboard events
  drawing_live: (data: { roomId: string; element: CanvasElement | null }) => void;
  element_commit: (data: { roomId: string; element: CanvasElement }) => void;
  element_delete: (data: { roomId: string; elementId: string }) => void;
  canvas_clear: (data: { roomId: string; mapId: string }) => void;
  canvas_sync: (data: { roomId: string; mapId: string; elements: CanvasElement[] }) => void;

  // WebRTC Voice Signaling & Status
  webrtc_signal: (data: { to: string; signal: any }) => void;
  voice_status: (data: { roomId: string; isMuted: boolean; isSpeaking: boolean }) => void;
}

// Server -> Client Events
export interface ServerToClientEvents {
  public_rooms_updated: (rooms: PublicRoomSummary[]) => void;
  room_joined: (room: Room) => void;
  user_joined: (data: { member: RoomMember; membersCount: number }) => void;
  user_left: (data: { memberId: string; memberName: string; membersCount: number }) => void;
  host_changed: (data: { newHostId: string }) => void;
  error_message: (message: string) => void;
  select_map: (data: { mapId: string }) => void;
  select_agent: (data: { userId: string; agentId: string | null }) => void;
  cursor_move: (data: { userId: string; userName: string; color: string; x: number; y: number }) => void;
  cursor_leave: (data: { userId: string }) => void;

  // Real-time collaborative whiteboard events
  drawing_live: (data: { userId: string; element: CanvasElement | null }) => void;
  element_commit: (data: { userId: string; element: CanvasElement }) => void;
  element_delete: (data: { elementId: string }) => void;
  canvas_clear: (data: { mapId: string }) => void;
  canvas_sync: (data: { mapId: string; elements: CanvasElement[] }) => void;

  // WebRTC Voice Signaling & Status
  webrtc_signal: (data: { from: string; signal: any }) => void;
  voice_status: (data: { userId: string; isMuted: boolean; isSpeaking: boolean }) => void;
}

export interface SocketData {
  userId?: string;
  userName?: string;
  currentRoomId?: string;
}
