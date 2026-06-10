import { FestivalEvent, FestivalHotZone, RoadBlock, MapData, Position } from './types';
import {
  FESTIVAL_NAMES,
  FESTIVAL_DESCRIPTIONS,
  FESTIVAL_MIN_DURATION,
  FESTIVAL_MAX_DURATION,
  HOT_ZONE_REWARD_MULTIPLIER_MIN,
  HOT_ZONE_REWARD_MULTIPLIER_MAX,
  HOT_ZONE_CONGESTION_LEVEL_MIN,
  HOT_ZONE_CONGESTION_LEVEL_MAX,
  HOT_ZONE_LATE_PENALTY_MULTIPLIER,
  ROAD_BLOCK_DURATION_MIN,
  ROAD_BLOCK_DURATION_MAX,
  ROAD_BLOCK_CHANCE,
  HOT_ZONE_MIN_RADIUS,
  HOT_ZONE_MAX_RADIUS,
  GRID_SIZE,
  COLS,
  ROWS,
} from './constants';

export function createFestivalEvent(
  map: MapData,
  currentTime: number,
  existingHotZones: FestivalHotZone[] = []
): FestivalEvent {
  const name = FESTIVAL_NAMES[Math.floor(Math.random() * FESTIVAL_NAMES.length)];
  const description = FESTIVAL_DESCRIPTIONS[Math.floor(Math.random() * FESTIVAL_DESCRIPTIONS.length)];
  const duration = FESTIVAL_MIN_DURATION + Math.random() * (FESTIVAL_MAX_DURATION - FESTIVAL_MIN_DURATION);

  const hotZones = generateHotZones(map, existingHotZones);
  const roadBlocks = generateInitialRoadBlocks(map, hotZones, currentTime);

  return {
    id: `festival-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    description,
    startTime: currentTime,
    endTime: currentTime + duration,
    hotZones,
    roadBlocks,
    orderSpawnBoost: 2 + Math.random() * 2,
    isActive: true,
  };
}

export function generateHotZones(
  map: MapData,
  existingHotZones: FestivalHotZone[]
): FestivalHotZone[] {
  const zones: FestivalHotZone[] = [];
  const zoneCount = 1 + Math.floor(Math.random() * 2);

  for (let i = 0; i < zoneCount; i++) {
    let attempts = 0;
    let validZone: FestivalHotZone | null = null;

    while (attempts < 50 && !validZone) {
      const commercialBuildings = map.buildings.filter((b) => b.type === 'commercial');
      const baseBuilding = commercialBuildings.length > 0
        ? commercialBuildings[Math.floor(Math.random() * commercialBuildings.length)]
        : map.buildings[Math.floor(Math.random() * map.buildings.length)];

      const centerX = baseBuilding.x + baseBuilding.width / 2;
      const centerY = baseBuilding.y + baseBuilding.height / 2;
      const radius = HOT_ZONE_MIN_RADIUS + Math.random() * (HOT_ZONE_MAX_RADIUS - HOT_ZONE_MIN_RADIUS);

      let tooClose = false;
      for (const existing of [...existingHotZones, ...zones]) {
        const dist = Math.hypot(centerX - existing.centerX, centerY - existing.centerY);
        if (dist < existing.radius + radius) {
          tooClose = true;
          break;
        }
      }

      if (!tooClose && centerX > GRID_SIZE * 2 && centerX < map.width - GRID_SIZE * 2 &&
          centerY > GRID_SIZE * 2 && centerY < map.height - GRID_SIZE * 2) {
        validZone = {
          id: `hotzone-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 5)}`,
          name: getZoneName(baseBuilding.type, i),
          centerX,
          centerY,
          radius,
          rewardMultiplier: HOT_ZONE_REWARD_MULTIPLIER_MIN +
            Math.random() * (HOT_ZONE_REWARD_MULTIPLIER_MAX - HOT_ZONE_REWARD_MULTIPLIER_MIN),
          congestionLevel: HOT_ZONE_CONGESTION_LEVEL_MIN +
            Math.random() * (HOT_ZONE_CONGESTION_LEVEL_MAX - HOT_ZONE_CONGESTION_LEVEL_MIN),
          latePenaltyMultiplier: HOT_ZONE_LATE_PENALTY_MULTIPLIER,
        };
      }
      attempts++;
    }

    if (validZone) {
      zones.push(validZone);
    }
  }

  return zones;
}

function getZoneName(buildingType: string, index: number): string {
  const names = ['中央广场', '步行街', '购物中心', '美食区', '娱乐中心'];
  return names[index % names.length];
}

export function generateInitialRoadBlocks(
  map: MapData,
  hotZones: FestivalHotZone[],
  currentTime: number
): RoadBlock[] {
  const blocks: RoadBlock[] = [];
  const hotZoneRoads = map.roads.filter((road) => {
    const roadCenterX = road.x + road.width / 2;
    const roadCenterY = road.y + road.height / 2;
    return hotZones.some(
      (zone) => Math.hypot(roadCenterX - zone.centerX, roadCenterY - zone.centerY) < zone.radius * 1.5
    );
  });

  for (const road of hotZoneRoads) {
    if (Math.random() < ROAD_BLOCK_CHANCE) {
      const duration = ROAD_BLOCK_DURATION_MIN +
        Math.random() * (ROAD_BLOCK_DURATION_MAX - ROAD_BLOCK_DURATION_MIN);
      blocks.push({
        id: `block-${Date.now()}-${road.id}-${Math.random().toString(36).substr(2, 5)}`,
        roadId: road.id,
        x: road.x,
        y: road.y,
        width: road.width,
        height: road.height,
        startTime: currentTime,
        endTime: currentTime + duration,
      });
    }
  }

  return blocks;
}

export function updateFestivalState(
  festival: FestivalEvent | null,
  activeRoadBlocks: RoadBlock[],
  currentTime: number,
  deltaTime: number,
  map: MapData
): {
  festival: FestivalEvent | null;
  activeRoadBlocks: RoadBlock[];
  newBlocks: RoadBlock[];
  endedFestival: FestivalEvent | null;
} {
  let endedFestival: FestivalEvent | null = null;
  let newBlocks: RoadBlock[] = [];
  let updatedFestival = festival;
  let updatedBlocks = [...activeRoadBlocks];

  if (updatedFestival) {
    if (currentTime >= updatedFestival.endTime) {
      endedFestival = updatedFestival;
      updatedFestival = { ...updatedFestival, isActive: false };
      updatedBlocks = [];
    } else {
      const newBlockList = generatePeriodicRoadBlocks(
        map,
        updatedFestival.hotZones,
        currentTime,
        deltaTime
      );
      newBlocks = newBlockList;
      updatedBlocks = [...updatedBlocks, ...newBlockList];
    }
  }

  updatedBlocks = updatedBlocks.filter((block) => currentTime < block.endTime);

  if (updatedFestival && endedFestival) {
    updatedFestival = null;
  }

  return {
    festival: updatedFestival,
    activeRoadBlocks: updatedBlocks,
    newBlocks,
    endedFestival,
  };
}

export function generatePeriodicRoadBlocks(
  map: MapData,
  hotZones: FestivalHotZone[],
  currentTime: number,
  deltaTime: number
): RoadBlock[] {
  const blocks: RoadBlock[] = [];
  const chancePerSecond = 0.02;
  const rollChance = chancePerSecond * deltaTime;

  if (Math.random() > rollChance) return blocks;

  const hotZoneRoads = map.roads.filter((road) => {
    const roadCenterX = road.x + road.width / 2;
    const roadCenterY = road.y + road.height / 2;
    return hotZones.some(
      (zone) => Math.hypot(roadCenterX - zone.centerX, roadCenterY - zone.centerY) < zone.radius * 1.2
    );
  });

  if (hotZoneRoads.length === 0) return blocks;

  const road = hotZoneRoads[Math.floor(Math.random() * hotZoneRoads.length)];
  const duration = ROAD_BLOCK_DURATION_MIN +
    Math.random() * (ROAD_BLOCK_DURATION_MAX - ROAD_BLOCK_DURATION_MIN);

  blocks.push({
    id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    roadId: road.id,
    x: road.x,
    y: road.y,
    width: road.width,
    height: road.height,
    startTime: currentTime,
    endTime: currentTime + duration,
  });

  return blocks;
}

export function isInHotZone(
  position: Position,
  hotZones: FestivalHotZone[]
): FestivalHotZone | null {
  for (const zone of hotZones) {
    const dist = Math.hypot(position.x - zone.centerX, position.y - zone.centerY);
    if (dist < zone.radius) {
      return zone;
    }
  }
  return null;
}

export function isPositionBlocked(
  x: number,
  y: number,
  blocks: RoadBlock[]
): boolean {
  for (const block of blocks) {
    if (
      x >= block.x &&
      x < block.x + block.width &&
      y >= block.y &&
      y < block.y + block.height
    ) {
      return true;
    }
  }
  return false;
}

export function getFestivalRemainingTime(festival: FestivalEvent, currentTime: number): number {
  return Math.max(0, festival.endTime - currentTime);
}

export function formatFestivalTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
