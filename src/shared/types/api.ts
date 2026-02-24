/**
 * API response wrappers matching dg-core response models
 */

/** Auth responses */
export interface TokenResponse {
  user_id: string;
  access_token: string;
  expires_at: string;
}

export interface UserProfileResponse {
  user_id: string;
  username: string;
  role: string;
  is_active: boolean;
  created_at: string;
  platform_bindings: PlatformBinding[];
}

export interface PlatformBinding {
  platform: string;
  platform_uid: string;
  bound_at: string;
}

/** Game responses */
export interface ListGamesResponse {
  games: GameSummary[];
}

export interface GameSummary {
  game_id: string;
  name: string;
  status: string;
  created_at: string | null;
}

export interface GameDetailResponse {
  game_id: string;
  name: string;
  status: string;
  config: Record<string, unknown> | null;
  players: GamePlayerInfo[];
}

export interface GamePlayerInfo {
  user_id: string;
  username: string | null;
  role: string;
  active_patient_id: string | null;
  active_patient_name: string | null;
}

/** Character responses */
export interface ListCharactersResponse {
  game_id: string;
  characters: PatientSummary[];
}

export interface PatientSummary {
  patient_id: string;
  name: string;
  soul_color: string;
}

export interface CreatePatientResponse {
  patient_id: string;
  name: string;
  swap_file: Record<string, unknown>;
}

export interface ActiveCharacterResponse {
  patient: PatientBrief;
  ghost: GhostDetail | null;
}

export interface PatientBrief {
  id: string;
  name: string;
  soul_color: string;
  gender: string | null;
  age: number | null;
  height: string | null;
  weight: string | null;
  identity: string | null;
  appearance: string | null;
  statement: string | null;
  portrait_url: string | null;
  region_id: string | null;
  location_id: string | null;
}

export interface PatientDetailResponse {
  patient: PatientFull;
  ghost: GhostDetail | null;
}

export interface PatientFull {
  id: string;
  name: string;
  soul_color: string;
  gender: string | null;
  age: number | null;
  height: string | null;
  weight: string | null;
  identity: string | null;
  appearance: string | null;
  statement: string | null;
  portrait_url: string | null;
  personality_archives: Record<string, string> | null;
  ideal_projection: string | null;
  current_region_id: string | null;
  current_location_id: string | null;
}

export interface UpdatePatientResponse {
  patient: PatientFull;
}

export interface GhostDetail {
  id: string;
  name: string;
  cmyk: { C: number; M: number; Y: number; K: number };
  hp: number;
  hp_max: number;
  mp: number;
  mp_max: number;
  appearance: string | null;
  personality: string | null;
  print_abilities: PrintAbilityInfo[];
  buffs: BuffInfo[];
  origin_data: Record<string, unknown>;
}

export interface PrintAbilityInfo {
  id: string;
  name: string;
  color: string;
  description: string | null;
  ability_count: number;
}

export interface BuffInfo {
  id: string;
  name: string;
  expression: string;
  buff_type: string | null;
  remaining_rounds: number;
}

export interface SwitchCharacterResponse {
  active_patient_id: string;
}

export interface DeletePatientResponse {
  deleted: string;
}

/** Ghost responses */
export interface GhostSummary {
  ghost_id: string;
  name: string;
  current_patient_id: string | null;
  current_patient_name: string | null;
  cmyk: { C: number; M: number; Y: number; K: number };
  hp: number;
  hp_max: number;
}

export interface ListGhostsResponse {
  game_id: string;
  ghosts: GhostSummary[];
}

/** Session responses */
export interface SessionSummary {
  session_id: string;
  status: string;
  region_id: string | null;
  region_name: string | null;
  location_id: string | null;
  location_name: string | null;
  started_at: string | null;
  ended_at: string | null;
}

export interface ListSessionsResponse {
  game_id: string;
  sessions: SessionSummary[];
}

/** Region responses */
export interface ListRegionsResponse {
  regions: RegionInfo[];
}

export interface RegionInfo {
  id: string;
  code: string;
  name: string;
  description: string | null;
}

/** Item responses */
export interface InventoryItemInfo {
  item_def_id: string;
  count: number;
}

export interface ListInventoryResponse {
  patient_id: string;
  items: InventoryItemInfo[];
}

/** Communication responses */
export interface PendingCommInfo {
  id: string;
  initiator_patient_id: string;
  initiator_patient_name: string;
  target_patient_id: string;
  target_patient_name: string;
  status: string;
}

export interface ListPendingCommunicationsResponse {
  pending_requests: PendingCommInfo[];
}

/** Engine result (WebSocket + event response) */
export interface EngineResult {
  success: boolean;
  event_type: string;
  message: string;
  state_changes: StateChange[];
  narrative: string | null;
}

export interface StateChange {
  entity_type: string;
  entity_id: string;
  field: string;
  old_value: unknown;
  new_value: unknown;
}
