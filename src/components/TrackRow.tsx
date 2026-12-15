import { Pause, Play, Music2 } from "lucide-react";
import type { Track } from "@/lib/itunes.functions";
import { formatDuration } from "@/lib/playlists";
import { cn } from "@/lib/utils";

type Progress = { currentMs: number; durationMs: number };

type Props = {
  track: Track;
  playing: boolean;
  onTogglePlay: () => void;
  selected?: boolean;
  onToggleSelect?: () => void;
  selectionDisabled?: boolean;
  action?: React.ReactNode;
  inlinePlayer?: boolean;
  progress?: Progress | null | undefined;
};

export function TrackRow({
  track,
  playing,
  onTogglePlay,
  selected,
  onToggleSelect,
  selectionDisabled = false,
  action,
  inlinePlayer = true,
  progress,
}: Props) {
  const selectable = typeof onToggleSelect === "function";
  const canSelect = selectable && !selectionDisabled;
  const playable = Boolean(track.previewUrl || track.youtubeId);

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card transition-all",
        canSelect && "hover:border-primary/40 hover:shadow-sm",
        canSelect && selected && "border-primary bg-primary/5",
      )}
    >
    <div
      className={cn(
        "group flex items-center gap-3 p-3",
      )}
    >
      <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
        {track.artwork ? (
          <img
            src={track.artwork}
            alt={`Capa de ${track.album || track.title}`}
            loading="lazy"
            width={112}
            height={112}
            className="size-full object-cover"
          />
        ) : (
          <Music2 className="absolute inset-0 m-auto size-5 text-muted-foreground" />
        )}
        {playable ? (
          <button
            type="button"
            aria-label={playing ? "Parar" : track.youtubeId ? "Tocar no YouTube" : "Ouvir prévia"}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay();
            }}
            className={cn(
              "absolute inset-0 flex items-center justify-center bg-foreground/50 text-background opacity-0 transition-opacity group-hover:opacity-100",
              playing && "opacity-100",
            )}
          >
            {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{track.title}</p>
        <p className="truncate text-sm text-muted-foreground">{track.artist}</p>
        {track.album ? (
          <p className="truncate text-xs text-muted-foreground/80">{track.album}</p>
        ) : track.youtubeId ? (
          <p className="truncate text-xs text-muted-foreground/80">YouTube · música completa</p>
        ) : null}
      </div>

      <span className="hidden text-xs tabular-nums text-muted-foreground sm:block">
        {formatDuration(track.durationMs)}
      </span>

      {action}

      {selectable ? (
        <input
          type="checkbox"
          aria-label={`Selecionar ${track.title}`}
          title={
            selectionDisabled
              ? "Somente MP3s enviados do computador podem ser baixados"
              : undefined
          }
          checked={Boolean(selected)}
          disabled={selectionDisabled}
          onChange={() => onToggleSelect?.()}
          className="size-5 shrink-0 accent-primary disabled:cursor-not-allowed disabled:opacity-40"
        />
      ) : null}
    </div>
      {progress && progress.durationMs > 0 ? (
        <div className="flex items-center gap-2 px-3 pb-3 text-xs text-muted-foreground">
          <span className="w-9 shrink-0 tabular-nums">{formatDuration(progress.currentMs)}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-linear"
              style={{
                width: `${Math.min(100, (progress.currentMs / progress.durationMs) * 100)}%`,
              }}
            />
          </div>
          <span className="w-9 shrink-0 text-right tabular-nums">{formatDuration(progress.durationMs)}</span>
        </div>
      ) : null}
      {inlinePlayer && playing && track.youtubeId ? (
        <div className="px-3 pb-3" onClick={(e) => e.stopPropagation()}>
          <iframe
            title={`Player: ${track.title}`}
            src={`https://www.youtube-nocookie.com/embed/${track.youtubeId}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="mx-auto aspect-video w-72 max-w-full rounded-lg border-0"
          />
        </div>
      ) : null}
    </div>
  );
}
