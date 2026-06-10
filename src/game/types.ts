export interface Position {
  x: number;
  y: number;
}

export interface PlayerState {
  id: string;
  name: string;
  money: number;
  stamina: number;
  maxStamina: number;
  position: Position;
  currentOrderId: string | null;
  completedOrders: number;
  totalRating: number;
}

export interface VehicleState {
  id: string;
  battery: number;
  maxBattery: number;
  durability: number;
  maxDurability: number;
  speed: number;
  baseSpeed: number;
  position: Position;
  direction: 'up' | 'down' | 'left' | 'right';
}

export type OrderStatus = 'available' | 'accepted' | 'pickedup' | 'delivering' | 'completed' | 'failed';

export interface Order {
  id: string;
  pickupLocation: Position & { name: string };
  deliveryLocation: Position & { name: string };
  reward: number;
  deadline: number;
  maxDeadline: number;
  status: OrderStatus;
  customerUrgency: number;
  distance: number;
  createdAt: number;
  isFestivalOrder?: boolean;
  festivalBonus?: number;
  congestionPenalty?: number;
  wentThroughCongestion?: boolean;
}

export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'heavy_rain' | 'storm';

export interface WeatherState {
  type: WeatherType;
  intensity: number;
  speedModifier: number;
  nextChangeTime: number;
}

export interface Road {
  id: string;
  type: 'horizontal' | 'vertical' | 'intersection';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Building {
  id: string;
  name: string;
  type: 'residential' | 'commercial' | 'industrial';
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

export interface LocationPoint {
  id: string;
  name: string;
  type: 'charging' | 'repair' | 'pickup' | 'delivery';
  x: number;
  y: number;
}

export interface MapData {
  width: number;
  height: number;
  gridSize: number;
  roads: Road[];
  buildings: Building[];
  chargingStations: LocationPoint[];
  repairShops: LocationPoint[];
}

export interface FestivalHotZone {
  id: string;
  name: string;
  centerX: number;
  centerY: number;
  radius: number;
  rewardMultiplier: number;
  congestionLevel: number;
  latePenaltyMultiplier: number;
}

export interface RoadBlock {
  id: string;
  roadId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  startTime: number;
  endTime: number;
}

export interface FestivalEvent {
  id: string;
  name: string;
  description: string;
  startTime: number;
  endTime: number;
  hotZones: FestivalHotZone[];
  roadBlocks: RoadBlock[];
  orderSpawnBoost: number;
  isActive: boolean;
}

export interface IncomeRecord {
  id: string;
  orderId: string;
  baseReward: number;
  latePenalty: number;
  bonus: number;
  festivalBonus: number;
  congestionPenalty: number;
  finalAmount: number;
  rating: number;
  completedAt: number;
  details: string;
  isFestivalOrder: boolean;
}

export interface GameState {
  player: PlayerState;
  vehicle: VehicleState;
  weather: WeatherState;
  orders: Order[];
  incomeRecords: IncomeRecord[];
  map: MapData;
  gameTime: number;
  isPaused: boolean;
  isGameOver: boolean;
  showSettlement: boolean;
  lastSettlement: IncomeRecord | null;
  plannedPath: Position[];
  isCharging: boolean;
  isRepairing: boolean;
  isResting: boolean;
  festival: FestivalEvent | null;
  activeRoadBlocks: RoadBlock[];
  lastFestivalEndTime: number;
}

export interface GameSave {
  version: string;
  savedAt: number;
  player: PlayerState;
  vehicle: VehicleState;
  weather: WeatherState;
  orders: Order[];
  incomeRecords: IncomeRecord[];
  gameTime: number;
  map: MapData;
  festival: FestivalEvent | null;
  activeRoadBlocks: RoadBlock[];
  lastFestivalEndTime: number;
}

export type GameAction =
  | { type: 'MOVE'; direction: 'up' | 'down' | 'left' | 'right' }
  | { type: 'ACCEPT_ORDER'; orderId: string }
  | { type: 'PICKUP_ORDER'; orderId: string }
  | { type: 'DELIVER_ORDER'; orderId: string }
  | { type: 'START_CHARGING' }
  | { type: 'STOP_CHARGING' }
  | { type: 'START_REPAIRING' }
  | { type: 'STOP_REPAIRING' }
  | { type: 'START_RESTING' }
  | { type: 'STOP_RESTING' }
  | { type: 'GENERATE_ORDERS' }
  | { type: 'TICK'; deltaTime: number }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'CLOSE_SETTLEMENT' }
  | { type: 'PLAN_PATH'; path: Position[] }
  | { type: 'CLEAR_PATH' }
  | { type: 'NEW_GAME' }
  | { type: 'LOAD_GAME'; save: GameSave }
  | { type: 'GAME_OVER' }
  | { type: 'START_FESTIVAL'; festival: FestivalEvent }
  | { type: 'END_FESTIVAL' }
  | { type: 'UPDATE_ROAD_BLOCKS'; blocks: RoadBlock[] };
