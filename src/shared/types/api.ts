/**
 * API response wrappers matching dg-core response models
 */

/** Auth responses */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  user_id: string;
}

export interface UserProfileResponse {
  id: string;
  username: string;
  email: string | null;
  role: string;
  platform_bindings: PlatformBinding[];
}

export interface PlatformBinding {
  id: string;
  platform: string;
  platform_uid: string;
}

/** Game responses */
export interface ListGamesResponse {
  games: GameBrief[];
}

export interface GameBrief {
  id: string;
  name: string;
  status: string;
  player_count: number;
  role: string;
}

export interface GameDetailResponse {
  id: string;
  name: string;
  status: string;
  players: GamePlayerInfo[];
}

export interface GamePlayerInfo {
  user_id: string;
  username: string;
  role: string;
  active_patient_id: string | null;
}

/** Character responses */
export interface ListCharactersResponse {
  characters: CharacterBrief[];
}

export interface CharacterBrief {
  patient_id: string;
  patient_name: string;
  soul_color: string;
  ghost_id: string | null;
  ghost_name: string | null;
}

export interface ActiveCharacterResponse {
  patient: PatientFull;
  ghost: GhostFull | null;
}

export interface PatientFull {
  id: string;
  user_id: string;
  game_id: string;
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

export interface GhostFull {
  id: string;
  current_patient_id: string;
  origin_patient_id: string;
  name: string;
  cmyk: { C: number; M: number; Y: number; K: number };
  hp: number;
  hp_max: number;
  mp: number;
  mp_max: number;
  archive_unlock: Record<string, boolean>;
  origin_name: string;
  origin_identity: string | null;
  origin_soul_color: string;
  origin_ideal_projection: string | null;
  print_abilities: PrintAbilityInfo[];
  buffs: BuffInfo[];
  color_fragments: ColorFragmentInfo[];
}

export interface PrintAbilityInfo {
  id: string;
  name: string;
  color: string;
  ability_count: number;
}

export interface BuffInfo {
  id: string;
  name: string;
  expression: string;
  buff_type: string;
  remaining_rounds: number | null;
}

export interface ColorFragmentInfo {
  id: string;
  color: string;
  value: number;
  redeemed: boolean;
}

/** Session responses */
export interface SessionInfoResponse {
  id: string;
  game_id: string;
  status: string;
  started_at: string;
  ended_at: string | null;
  region_id: string | null;
  location_id: string | null;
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
export interface ListInventoryResponse {
  items: InventoryItemInfo[];
}

export interface InventoryItemInfo {
  id: string;
  item_def_id: string;
  count: number;
}

/** Communication responses */
export interface ListPendingCommunicationsResponse {
  communications: CommunicationInfo[];
}

export interface CommunicationInfo {
  id: string;
  initiator_patient_id: string;
  target_patient_id: string;
  status: string;
  transferred_ability_id: string | null;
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
