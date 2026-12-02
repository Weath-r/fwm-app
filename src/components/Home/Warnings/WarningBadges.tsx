"use client";
import HazardIcon from "@/components/Warnings/components/HazardIcon";

const EXTREME_LEVEL_ID = 3;

export const levelTint = (color: string) => `${color}1A`;

type WarningTileProps = {
    asset: string;
    label: string;
    color: string;
    levelId: number;
    isActive: boolean;
    size: "md" | "lg";
};

export function WarningTile({ asset, label, color, levelId, isActive, size }: WarningTileProps) {
    const iconFill = isActive && levelId >= EXTREME_LEVEL_ID ? "fill-white" : "fill-primary";
    const sizeClasses =
        size === "lg" ? "size-11 rounded-[10px] md:size-14 md:rounded-xl" : "size-10 rounded-[9px]";
    return (
        <span
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center border-2 p-2 ${sizeClasses}`}
            style={{ backgroundColor: isActive ? color : "#FFFFFF", borderColor: color }}
        >
            {asset && (
                <HazardIcon asset={asset} label={label} className={`size-full ${iconFill}`} />
            )}
        </span>
    );
}

export function LevelDot({ color }: { color: string }) {
    return (
        <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full ring-1 ring-primary/20"
            style={{ backgroundColor: color }}
        />
    );
}

export function StatusTag({ isActive, label }: { isActive: boolean; label: string }) {
    return isActive ? (
        <span className="shrink-0 rounded-md bg-primary px-2 py-1 text-xs font-semibold text-white">
            {label}
        </span>
    ) : (
        <span className="shrink-0 rounded-md border border-primary px-[7px] py-[3px] text-xs font-semibold text-primary">
            {label}
        </span>
    );
}
