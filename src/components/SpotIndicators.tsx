import { ChargingStatus, NoiseLevel } from '../data/spots';

interface NoiseMeterProps {
  level: NoiseLevel;
  compact?: boolean;
  onDark?: boolean;
}

export function NoiseMeter({
  level,
  compact = false,
  onDark = false,
}: NoiseMeterProps) {
  const isUnknown = level === 'Not verified';
  const activeBars =
    level === 'Quiet' ? 1 : level === 'Moderate' ? 2 : level === 'Lively' ? 3 : 0;
  const activeColor = onDark ? 'bg-[#B8F2E6]' : 'bg-[#14213D]';
  const inactiveColor = onDark ? 'bg-[#FCFCFC]/25' : 'bg-[#14213D]/20';
  const textColor = onDark ? 'text-[#FCFCFC]' : 'text-[#14213D]';

  return (
    <span
      className={`inline-flex items-center gap-2 ${textColor}`}
      aria-label={`Noise level: ${level}`}
    >
      <span
        className="inline-flex items-end gap-[2.5px] h-3.5 shrink-0"
        aria-hidden="true"
      >
        <span
          className={`w-[3.5px] h-1.5 rounded-[1px] ${
            !isUnknown && activeBars >= 1 ? activeColor : inactiveColor
          }`}
        />
        <span
          className={`w-[3.5px] h-2.5 rounded-[1px] ${
            !isUnknown && activeBars >= 2 ? activeColor : inactiveColor
          }`}
        />
        <span
          className={`w-[3.5px] h-3.5 rounded-[1px] ${
            !isUnknown && activeBars >= 3 ? activeColor : inactiveColor
          }`}
        />
      </span>
      <span
        className={`${compact ? 'text-sm' : 'text-base'} ${
          isUnknown ? 'opacity-75' : 'font-medium'
        }`}
      >
        {level}
      </span>
    </span>
  );
}

interface ChargingBatteryProps {
  status: ChargingStatus;
  compact?: boolean;
  onDark?: boolean;
}

export function ChargingBattery({
  status,
  compact = false,
  onDark = false,
}: ChargingBatteryProps) {
  const isUnknown = status === 'Not verified';
  const fillCount =
    status === 'Most seats' ? 3 : status === 'Limited' ? 1 : 0;
  const stroke = onDark ? '#B8F2E6' : '#14213D';
  const fill = onDark ? '#B8F2E6' : '#14213D';
  const textColor = onDark ? 'text-[#FCFCFC]' : 'text-[#14213D]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${textColor}`}
      aria-label={`Charging points: ${status}`}
    >
      <svg
        width="22"
        height="13"
        viewBox="0 0 22 13"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="0.75"
          y="1"
          width="17.5"
          height="11"
          rx="2"
          stroke={stroke}
          strokeWidth="1.5"
          strokeDasharray={isUnknown ? '2.5 2' : undefined}
        />
        <rect
          x="19.25"
          y="4"
          width="2"
          height="5"
          rx="0.75"
          fill={fill}
          opacity={isUnknown ? 0.5 : 1}
        />
        {!isUnknown && fillCount >= 1 && (
          <rect x="2.75" y="3" width="3.8" height="7" rx="0.75" fill={fill} />
        )}
        {!isUnknown && fillCount >= 2 && (
          <rect x="7.6" y="3" width="3.8" height="7" rx="0.75" fill={fill} />
        )}
        {!isUnknown && fillCount >= 3 && (
          <rect x="12.45" y="3" width="3.8" height="7" rx="0.75" fill={fill} />
        )}
      </svg>
      <span
        className={`${compact ? 'text-sm' : 'text-base'} ${
          isUnknown ? 'opacity-75' : 'font-medium'
        }`}
      >
        {status}
      </span>
    </span>
  );
}
