import { AppConfig } from '../types';

// 1. Hero Apps (Dock) - Expanded set
export const DOCK_APPS: AppConfig[] = [
  { id: 'files', name: 'Globe Files', icon: 'bi-folder2-open', component: 'files' },
  { id: 'portal', name: 'NAS Access', icon: 'bi-grid-3x3-gap-fill', component: 'aes-portal' },
  { id: 'c1701', name: 'C-1701 Globemaster', icon: 'bi-airplane-engines', component: 'c1701' },
  { id: 'q117', name: 'Q-117 Eagle', icon: 'bi-airplane-fill', component: 'q117' },
  { id: 'f15', name: 'F-15C Eagle', icon: 'bi-airplane-fill', component: 'f15' },
  { id: 'f14', name: 'F-14 Tomcat', icon: 'bi-airplane-engines', component: 'f14' },
  { id: 'f16', name: 'F-16 Falcon', icon: 'bi-send-fill', component: 'f16' }, 
  { id: 'v22', name: 'V-22 Osprey', icon: 'bi-airplane', component: 'v22' },
  { id: 't7a', name: 'T-7A Red Hawk', icon: 'bi-airplane-fill', component: 't7a' },
  { id: 'ch47', name: 'CH-47 Chinook', icon: 'bi-fan', component: 'ch47' },
  { id: 'nav', name: 'Navigation', icon: 'bi-compass', component: 'navigation' },
  { id: 'settings', name: 'System', icon: 'bi-gear-wide-connected', component: 'settings' }, 
];

// 2. System Modules (Settings > Modules)
export const SYSTEM_MODULES: AppConfig[] = [
  // Infrastructure
  { id: 'blackbox', name: 'BlackBox SBB-1', icon: 'bi-box-seam-fill', component: 'blackbox' },
  { id: 'mercutio', name: 'Mercutio Vault', icon: 'bi-key-fill', component: 'mercutio' },
  { id: 'hil', name: 'LeMay HIL', icon: 'bi-motherboard-fill', component: 'hil' },
  { id: 'vance', name: 'Vance ITAR', icon: 'bi-lock-fill', component: 'vance' },
  { id: 'armstrong', name: 'Armstrong Engine', icon: 'bi-clipboard-check-fill', component: 'armstrong' },
  { id: 'goddard', name: 'Goddard Regulation', icon: 'bi-shield-shaded', component: 'goddard' },
  { id: 'swim', name: 'SWIM Gateway', icon: 'bi-clouds-fill', component: 'swim' },
  { id: 'wainwright', name: 'Network Ops', icon: 'bi-diagram-2-fill', component: 'wainwright' },
  { id: 'hughes', name: 'Credential Hub', icon: 'bi-person-vcard-fill', component: 'hughes' },
  { id: 'sentinel', name: 'Sentinel', icon: 'bi-shield-check', component: 'sentinel' },
  { id: 'sys_arch', name: 'Architecture', icon: 'bi-diagram-3-fill', component: 'sys_arch' },
  { id: 'ai_diag', name: 'AI Diagnostics', icon: 'bi-robot', component: 'ai_diag' }, 
  { id: 'global_console', name: 'Global API & Schemas', icon: 'bi-window-sidebar', component: 'global_console' }, 
  { id: 'engineering_diagnostics', name: 'Engineering Diagnostics', icon: 'bi-wrench', component: 'engineering_diagnostics' },
  { id: 'compliance_productization', name: 'FAA Compliance & Certification', icon: 'bi-shield-fill-check', component: 'compliance_productization' },
  
  // Intelligence
  { id: 'grok', name: 'Grok Brain', icon: 'bi-cpu-fill', component: 'grok' },
  { id: 'npu_a', name: 'Edge Nexus', icon: 'bi-layers-fill', component: 'npu_a' },
  { id: 'patton', name: 'Patton Cmd', icon: 'bi-crosshair', component: 'patton' },
  
  // Avionics / Flight
  { id: 'macarthur', name: 'Vision', icon: 'bi-eye-fill', component: 'macarthur' },
  { id: 'doolittle', name: 'Identity', icon: 'bi-shield-lock-fill', component: 'doolittle' },
  { id: 'eisenhower', name: 'Controls', icon: 'bi-sliders', component: 'eisenhower' },
  { id: 'stilwell', name: 'Stilwell Comms', icon: 'bi-mic-fill', component: 'stilwell' },
  { id: 'arnold', name: 'Arnold Route', icon: 'bi-map-fill', component: 'arnold' },
  
  // Utilities
  { id: 'gauges', name: 'Telemetry', icon: 'bi-speedometer2', component: 'gauges' },
  { id: 'health', name: 'Engineering', icon: 'bi-activity', component: 'health' },
  { id: 'security', name: 'Shields', icon: 'bi-shield-check', component: 'security' },
  { id: 'term', name: 'Terminal', icon: 'bi-terminal', component: 'terminal' },
  { id: 'comms', name: 'Comms', icon: 'bi-chat-square-quote', component: 'comms' },
];

// 3. Internal Apps (Launched via Portal/Task Context)
export const INTERNAL_APPS: Record<string, AppConfig> = {
  'aes': { id: 'aes', name: 'AES Surveillance', icon: 'bi-radar', component: 'aes' },
  'tsa': { id: 'tsa', name: 'TSA Overwatch', icon: 'bi-person-badge-fill', component: 'tsa' },
  'ats': { id: 'ats', name: 'ATS Module', icon: 'bi-broadcast', component: 'ats' },
  'atm': { id: 'atm', name: 'ATM Module', icon: 'bi-diagram-3', component: 'atm' },
  'logs': { id: 'logs', name: 'Logbook', icon: 'bi-journal-text', component: 'logs' },
  'bradley': { id: 'bradley', name: 'Bradley Surface', icon: 'bi-arrows-move', component: 'bradley' },
  'tunner': { id: 'tunner', name: 'Tunner WX', icon: 'bi-cloud-lightning-rain-fill', component: 'tunner' },
  'earhart': { id: 'earhart', name: 'Earhart AIM', icon: 'bi-database-fill-check', component: 'earhart' },
  'yeager': { id: 'yeager', name: 'Yeager UTM', icon: 'bi-airplane-engines', component: 'yeager' },
  'compliance': { id: 'compliance', name: 'FAA Compliance', icon: 'bi-file-earmark-check-fill', component: 'compliance' },
  'blackoak': { id: 'blackoak', name: 'Black Oak', icon: 'bi-tree-fill', component: 'blackoak' },
  'f15': { id: 'f15', name: 'F-15C Eagle', icon: 'bi-airplane-fill', component: 'f15' },
  ...SYSTEM_MODULES.reduce((acc, app) => ({ ...acc, [app.id]: app }), {})
};

export const ALL_APPS = [...DOCK_APPS, ...SYSTEM_MODULES, ...Object.values(INTERNAL_APPS)];

export const getAppById = (id: string): AppConfig | undefined => {
    return DOCK_APPS.find(a => a.id === id) || INTERNAL_APPS[id] || SYSTEM_MODULES.find(a => a.id === id);
}