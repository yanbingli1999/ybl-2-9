import { Order, IncomeRecord, FestivalEvent } from './types';
import {
  LATE_PENALTY_RATE,
  EARLY_BONUS_RATE,
  URGENCY_BONUS_RATE,
  FESTIVAL_LATE_PENALTY_RATE,
  FESTIVAL_LATE_PENALTY_RATE_SEVERE,
  CONGESTION_SPEED_PENALTY,
} from './constants';

export interface SettlementResult {
  record: IncomeRecord;
  rating: number;
  details: string[];
}

export function calculateSettlement(
  order: Order,
  playerStamina: number,
  festival: FestivalEvent | null = null
): SettlementResult {
  const details: string[] = [];
  const isFestivalOrder = order.isFestivalOrder || false;
  const festivalBonus = order.festivalBonus || 0;
  const wentThroughCongestion = order.wentThroughCongestion || false;
  const pathCongestion = order.congestionPenalty || 0;

  const regularReward = order.reward - festivalBonus;
  details.push(`普通收益: ¥${Math.max(0, regularReward)}`);

  let baseReward = order.reward;

  if (isFestivalOrder && festivalBonus > 0) {
    details.push(`活动加成: +¥${festivalBonus}`);
  }

  const timeRatio = order.deadline / order.maxDeadline;
  let latePenalty = 0;
  let earlyBonus = 0;

  const lateRate = isFestivalOrder ? FESTIVAL_LATE_PENALTY_RATE : LATE_PENALTY_RATE;
  const severeLateRate = isFestivalOrder ? FESTIVAL_LATE_PENALTY_RATE_SEVERE : LATE_PENALTY_RATE * 2;

  if (timeRatio < 0.3) {
    latePenalty = Math.floor(baseReward * severeLateRate);
    details.push(`迟到严重${isFestivalOrder ? '(活动加倍)' : ''}: -¥${latePenalty}`);
  } else if (timeRatio < 0.6) {
    latePenalty = Math.floor(baseReward * lateRate);
    details.push(`迟到扣款${isFestivalOrder ? '(活动加倍)' : ''}: -¥${latePenalty}`);
  } else if (timeRatio > 0.85) {
    earlyBonus = Math.floor(baseReward * EARLY_BONUS_RATE);
    details.push(`提早送达奖励: +¥${earlyBonus}`);
  }

  let urgencyBonus = 0;
  if (order.customerUrgency >= 4 && timeRatio > 0.5) {
    urgencyBonus = Math.floor(baseReward * URGENCY_BONUS_RATE * order.customerUrgency);
    details.push(`紧急单奖励: +¥${urgencyBonus}`);
  }

  let congestionPenalty = 0;
  if (wentThroughCongestion && pathCongestion > 0) {
    congestionPenalty = Math.floor(baseReward * pathCongestion * CONGESTION_SPEED_PENALTY);
    if (congestionPenalty > 0) {
      details.push(`拥堵损耗: -¥${congestionPenalty}`);
    }
  }

  let staminaPenalty = 0;
  if (playerStamina < 20) {
    staminaPenalty = Math.floor(baseReward * 0.2);
    details.push(`体力透支: -¥${staminaPenalty}`);
  } else if (playerStamina < 40) {
    staminaPenalty = Math.floor(baseReward * 0.1);
    details.push(`体力不足: -¥${staminaPenalty}`);
  }

  let bonus = earlyBonus + urgencyBonus;
  let finalAmount = baseReward - latePenalty - staminaPenalty - congestionPenalty + bonus;

  if (finalAmount < 0) {
    finalAmount = 0;
  }

  const rating = calculateRating(timeRatio, order.customerUrgency, latePenalty > 0, playerStamina, isFestivalOrder);
  details.push(`客户评分: ${'⭐'.repeat(rating)}`);

  const finalDetails = details.join(' | ');

  return {
    record: {
      id: `income-${Date.now()}`,
      orderId: order.id,
      baseReward: Math.max(0, regularReward),
      latePenalty,
      bonus,
      festivalBonus,
      congestionPenalty,
      finalAmount,
      rating,
      completedAt: Date.now(),
      details: finalDetails,
      isFestivalOrder,
    },
    rating,
    details,
  };
}

function calculateRating(
  timeRatio: number,
  urgency: number,
  isLate: boolean,
  stamina: number,
  isFestivalOrder: boolean = false
): number {
  let rating = 3;

  if (timeRatio > 0.9) {
    rating += 1;
  } else if (timeRatio > 0.75) {
    rating += 0.5;
  } else if (timeRatio < 0.3) {
    rating -= 2;
  } else if (timeRatio < 0.5) {
    rating -= 1;
  }

  if (urgency >= 4 && !isLate) {
    rating += 0.5;
  }

  if (stamina < 20) {
    rating -= 1;
  } else if (stamina < 40) {
    rating -= 0.5;
  }

  if (isFestivalOrder && !isLate) {
    rating += 0.5;
  }

  rating = Math.max(1, Math.min(5, rating));
  return Math.round(rating);
}

export function calculateTotalRating(records: IncomeRecord[]): number {
  if (records.length === 0) return 0;
  const sum = records.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / records.length) * 10) / 10;
}

export function formatMoney(amount: number): string {
  return `¥${amount.toFixed(0)}`;
}

export function getRatingStars(rating: number): string {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  return '⭐'.repeat(fullStars) + (hasHalf ? '☆' : '');
}
