
export interface WindowState {
  id: string;
  appId: string;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: { x: number; y: number };
  size: { width: number; height: number };
  snapped?: 'left' | 'right' | null;
  preSnapPosition?: { x: number; y: number };
  preSnapSize?: { width: number; height: number };
  desktopIndex?: number;
}

export interface AppConfig {
  id: string;
  name: string;
  icon: string; // Bootstrap icon class
  component: 'files' | 'settings' | 'browser' | 'terminal' | 'mail' | 'store' | 'music' | 'comms' | 'navigation' | 'gauges' | 'health' | 'security' | 'logs' | 'f14' | 'f15' | 'f16' | 'ch47' | 'v22' | 'aes' | 'aes-portal' | 'tsa' | 'ats' | 'atm' | 'macarthur' | 'doolittle' | 'eisenhower' | 'grok' | 'npu_a' | 'patton' | 'bradley' | 'tunner' | 'wainwright' | 'earhart' | 'yeager' | 'compliance' | 'stilwell' | 'arnold' | 'swim' | 'hughes' | 'sentinel' | 'sys_arch' | 'blackoak' | 'ai_diag' | 't7a' | 'goddard' | 'armstrong' | 'vance' | 'hil' | 'mercutio' | 'blackbox' | 'q117';
}

export interface Block {
  index: number;
  timestamp: string;
  data: string;
  prevHash: string;
  hash: string;
  appId: string;
  status: 'SEALED' | 'VALIDATING';
}

export interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  icon: string;
  size?: string;
  modified: string;
  color?: string;
  content?: string;
}

export interface SidebarItem {
  icon: string;
  label: string;
  active?: boolean;
}

export interface Waypoint {
  id: string;
  x: number;
  y: number;
  name: string;
  type: 'planet' | 'star' | 'void';
}

export interface FlightTelemetry {
  altitude: number;
  velocity: number;
  fuel: number;
  engineTemp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export type DomainType = 'CIVILIAN' | 'STATE' | 'MILITARY' | 'EXPERIMENTAL';
export type PurposeType = 'PASSENGER' | 'CARGO' | 'SAR' | 'MEDEVAC' | 'COMBAT' | 'TRAINING' | 'FERRY';
export type RiskProfile = 'LOW' | 'STANDARD' | 'ELEVATED' | 'CRITICAL';

export interface ControlledAsset {
  id: string;
  name: string;
  category: string; // USML or ECCN
  releasability: 'FV' | 'NOFORN' | 'ALLIED';
  status: 'GATED' | 'OPEN' | 'BLOCKED';
}