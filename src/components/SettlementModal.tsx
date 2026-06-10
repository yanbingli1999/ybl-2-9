import { useGameStore } from '../store/gameStore';
import { formatMoney, getRatingStars } from '../game/EconomySystem';
import { X, Star, TrendingUp, TrendingDown, Award, PartyPopper, AlertTriangle } from 'lucide-react';

export default function SettlementModal() {
  const dispatch = useGameStore((state) => state.dispatch);
  const showSettlement = useGameStore((state) => state.showSettlement);
  const lastSettlement = useGameStore((state) => state.lastSettlement);

  if (!showSettlement || !lastSettlement) return null;

  const details = lastSettlement.details.split(' | ');
  const isFestivalOrder = lastSettlement.isFestivalOrder || false;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className={`game-card p-6 w-[420px] animate-[fadeIn_0.3s_ease-out] ${isFestivalOrder ? 'border-2 border-game-danger/70 shadow-[0_0_30px_rgba(255,71,87,0.3)]' : ''}`}>
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <h3 className={`font-pixel text-lg ${isFestivalOrder ? 'text-game-danger glow-text' : 'text-game-neon glow-text'}`}>
              订单结算
            </h3>
            {isFestivalOrder && (
              <span className="font-pixel text-xs text-game-danger flex items-center gap-1 bg-game-danger/20 px-2 py-1 rounded animate-pulse">
                <PartyPopper size={12} />
                节庆活动单
              </span>
            )}
          </div>
          <button
            onClick={() => dispatch({ type: 'CLOSE_SETTLEMENT' })}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="text-center mb-6">
          <div className="flex justify-center gap-1 mb-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={32}
                className={star <= lastSettlement.rating ? 'text-game-streetLight fill-game-streetLight' : 'text-gray-600'}
              />
            ))}
          </div>
          <p className="font-retro text-2xl text-game-streetLight">
            {getRatingStars(lastSettlement.rating)}
          </p>
        </div>

        <div className="bg-game-night/50 rounded-lg p-3 mb-4">
          <h4 className="font-pixel text-xs text-game-neon mb-2">📊 收益明细</h4>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-2 rounded bg-game-success/10">
              <div className="flex items-center gap-2">
                <span className="font-retro text-sm text-gray-300">普通收益</span>
              </div>
              <span className="font-retro text-lg text-game-success">
                +{formatMoney(lastSettlement.baseReward)}
              </span>
            </div>

            {lastSettlement.festivalBonus > 0 && (
              <div className="flex justify-between items-center p-2 rounded bg-game-danger/15">
                <div className="flex items-center gap-2">
                  <PartyPopper size={14} className="text-game-danger" />
                  <span className="font-retro text-sm text-game-danger">活动加成</span>
                </div>
                <span className="font-retro text-lg text-game-danger">
                  +{formatMoney(lastSettlement.festivalBonus)}
                </span>
              </div>
            )}

            {lastSettlement.bonus > 0 && (
              <div className="flex justify-between items-center p-2 rounded bg-game-success/10">
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-game-success" />
                  <span className="font-retro text-sm text-gray-300">额外奖励</span>
                </div>
                <span className="font-retro text-lg text-game-success">
                  +{formatMoney(lastSettlement.bonus)}
                </span>
              </div>
            )}

            {lastSettlement.latePenalty > 0 && (
              <div className="flex justify-between items-center p-2 rounded bg-game-danger/10">
                <div className="flex items-center gap-2">
                  <TrendingDown size={14} className="text-game-danger" />
                  <span className="font-retro text-sm text-gray-300">超时罚款{isFestivalOrder ? '(活动加倍)' : ''}</span>
                </div>
                <span className="font-retro text-lg text-game-danger">
                  -{formatMoney(lastSettlement.latePenalty)}
                </span>
              </div>
            )}

            {lastSettlement.congestionPenalty > 0 && (
              <div className="flex justify-between items-center p-2 rounded bg-game-streetLight/10">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={14} className="text-game-streetLight" />
                  <span className="font-retro text-sm text-gray-300">拥堵损耗</span>
                </div>
                <span className="font-retro text-lg text-game-streetLight">
                  -{formatMoney(lastSettlement.congestionPenalty)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-6 max-h-28 overflow-y-auto">
          {details.map((detail, index) => {
            const isPositive = detail.includes('+') || detail.includes('奖励') || detail.includes('收益') || detail.includes('加成');
            const isNegative = detail.includes('-') || detail.includes('扣款') || detail.includes('迟到') || detail.includes('损耗') || detail.includes('透支') || detail.includes('不足');
            const isRating = detail.includes('评分');
            if (isRating) return null;

            return (
              <div
                key={index}
                className={`flex justify-between items-center p-1.5 rounded text-xs ${
                  isPositive ? 'bg-game-success/5' : isNegative ? 'bg-game-danger/5' : 'bg-game-night/30'
                }`}
              >
                <span className="font-retro text-gray-400">
                  {detail.split(':')[0]}
                </span>
                <span className={`font-retro ${
                  isPositive ? 'text-game-success' : isNegative ? 'text-game-danger' : 'text-gray-300'
                }`}>
                  {detail.split(':')[1]}
                </span>
              </div>
            );
          })}
        </div>

        <div className="border-t border-game-neon/30 pt-4">
          <div className="flex justify-between items-center mb-4 p-3 bg-game-streetLight/10 rounded-lg">
            <span className="font-pixel text-sm text-gray-300">💰 最终收入</span>
            <span className={`font-pixel text-3xl ${isFestivalOrder ? 'text-game-danger' : 'text-game-streetLight'} glow-text`}>
              {formatMoney(lastSettlement.finalAmount)}
            </span>
          </div>

          <button
            onClick={() => dispatch({ type: 'CLOSE_SETTLEMENT' })}
            className={`pixel-btn w-full flex items-center justify-center gap-2 ${isFestivalOrder ? 'pixel-btn-danger' : ''}`}
          >
            <Award size={16} />
            {isFestivalOrder ? '继续赚活动奖励！' : '继续接单'}
          </button>
        </div>
      </div>
    </div>
  );
}
