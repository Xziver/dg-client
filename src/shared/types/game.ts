/**
 * CMYK Soul Color system
 */
export type SoulColor = "C" | "M" | "Y" | "K";

export const SOUL_COLORS: SoulColor[] = ["C", "M", "Y", "K"];

export const SOUL_COLOR_LABELS: Record<SoulColor, { en: string; cn: string }> =
  {
    C: { en: "CYAN", cn: "认知" },
    M: { en: "MAGENTA", cn: "力量" },
    Y: { en: "YELLOW", cn: "和谐" },
    K: { en: "KEY", cn: "意志" },
  };

/**
 * CMYK attribute values
 */
export interface CmykAttributes {
  C: number;
  M: number;
  Y: number;
  K: number;
}

/**
 * User account
 */
export interface User {
  id: string;
  username: string;
  email: string | null;
  role: "user" | "admin";
}

/**
 * Game instance
 */
export interface Game {
  id: string;
  name: string;
  status: "preparing" | "active" | "paused" | "ended";
}

/**
 * Game player participation
 */
export interface GamePlayer {
  game_id: string;
  user_id: string;
  role: "DM" | "PL";
  active_patient_id: string | null;
}

/**
 * Patient (褪色症患者)
 */
export interface Patient {
  id: string;
  user_id: string;
  game_id: string;
  name: string;
  soul_color: SoulColor;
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

/**
 * Ghost (电子幽灵)
 */
export interface Ghost {
  id: string;
  current_patient_id: string;
  origin_patient_id: string;
  name: string;
  cmyk: CmykAttributes;
  hp: number;
  hp_max: number;
  mp: number;
  mp_max: number;
  archive_unlock: Record<SoulColor, boolean>;
  origin_name: string;
  origin_identity: string | null;
  origin_soul_color: SoulColor;
  origin_ideal_projection: string | null;
}

/**
 * Print Ability (Ghost skill)
 */
export interface PrintAbility {
  id: string;
  ghost_id: string;
  name: string;
  color: SoulColor;
  ability_count: number;
  description?: string;
  source?: string;
}

/**
 * Active character response (patient + ghost)
 */
export interface ActiveCharacter {
  patient: Patient;
  ghost: Ghost | null;
  abilities: PrintAbility[];
}

/**
 * Region (geographic area)
 */
export interface Region {
  id: string;
  game_id: string;
  code: string;
  name: string;
  description: string | null;
}

/**
 * Location (place within region)
 */
export interface Location {
  id: string;
  region_id: string;
  name: string;
  description: string | null;
}

/**
 * Session (single play session)
 */
export interface Session {
  id: string;
  game_id: string;
  region_id: string | null;
  location_id: string | null;
  status: "active" | "paused" | "ended";
  started_at: string;
  ended_at: string | null;
}

/**
 * Buff (active effect on ghost)
 */
export interface Buff {
  id: string;
  ghost_id: string;
  name: string;
  expression: string;
  buff_type: "numeric" | "dice" | "attribute" | "text";
  remaining_rounds: number | null;
}

/**
 * Item definition
 */
export interface ItemDefinition {
  id: string;
  game_id: string;
  name: string;
  description: string | null;
  item_type: string;
  stackable: boolean;
}

/**
 * Player inventory item
 */
export interface PlayerItem {
  id: string;
  patient_id: string;
  item_def_id: string;
  count: number;
}

/**
 * Communication request
 */
export interface CommunicationRequest {
  id: string;
  initiator_patient_id: string;
  target_patient_id: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  transferred_ability_id: string | null;
}

/**
 * Color Fragment
 */
export interface ColorFragment {
  id: string;
  ghost_id: string;
  color: SoulColor;
  value: number;
  redeemed: boolean;
}
