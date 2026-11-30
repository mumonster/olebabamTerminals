import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { ModuleView } from "@/components/terminal/panels";
import { cn } from "@/lib/cn";
import { MODULES, type ModuleId, type PresetId } from "@/lib/market/universe";
import { useTerminal } from "@/lib/terminal/store";

export function DesktopBoard({ preset }: { preset: PresetId }) {
  const outer = useDefaultLayout({ id: `sentra-${preset}-outer` });
  const mid = useDefaultLayout({ id: `sentra-${preset}-mid` });
  const low = useDefaultLayout({ id: `sentra-${preset}-low` });
  const right = useDefaultLayout({ id: `sentra-${preset}-right` });
  const slots = useTerminal((state) => state.slots);

  return (
    <Group
      orientation="horizontal"
      className="h-full"
      id="sentra-outer"
      defaultLayout={outer.defaultLayout}
      onLayoutChanged={outer.onLayoutChanged}
    >
      <Panel id="left" defaultSize="20%" minSize="14%" className="min-h-0 overflow-hidden">
        <ModuleView id={slots.left} slot="left" />
      </Panel>
      <Bar axis="x" />
      <Panel id="center" defaultSize="54%" minSize="34%" className="min-h-0 overflow-hidden">
        <Group
          orientation="vertical"
          className="h-full"
          defaultLayout={mid.defaultLayout}
          onLayoutChanged={mid.onLayoutChanged}
        >
          <Panel id="top" defaultSize="64%" minSize="30%" className="min-h-0 overflow-hidden">
            <ModuleView id={slots.center} slot="center" />
          </Panel>
          <Bar axis="y" />
          <Panel id="low" defaultSize="36%" minSize="18%" className="min-h-0 overflow-hidden">
            <Group
              orientation="horizontal"
              className="h-full"
              defaultLayout={low.defaultLayout}
              onLayoutChanged={low.onLayoutChanged}
            >
              <Panel id="bottom" defaultSize="56%" minSize="30%" className="min-h-0 overflow-hidden">
                <ModuleView id={slots.bottom} slot="bottom" />
              </Panel>
              <Bar axis="x" />
              <Panel id="corner" defaultSize="44%" minSize="24%" className="min-h-0 overflow-hidden">
                <ModuleView id={slots.corner} slot="corner" />
              </Panel>
            </Group>
          </Panel>
        </Group>
      </Panel>
      <Bar axis="x" />
      <Panel id="side" defaultSize="26%" minSize="16%" className="min-h-0 overflow-hidden">
        <Group
          orientation="vertical"
          className="h-full"
          defaultLayout={right.defaultLayout}
          onLayoutChanged={right.onLayoutChanged}
        >
          <Panel id="side-top" defaultSize="58%" minSize="28%" className="min-h-0 overflow-hidden">
            <ModuleView id={slots.side} slot="side" />
          </Panel>
          <Bar axis="y" />
          <Panel id="dock" defaultSize="42%" minSize="20%" className="min-h-0 overflow-hidden">
            <ModuleView id={slots.dock} slot="dock" />
          </Panel>
        </Group>
      </Panel>
    </Group>
  );
}

function Bar({ axis }: { axis: "x" | "y" }) {
  return <Separator className={cn("bg-line", axis === "x" ? "w-1.5" : "h-1.5")} />;
}

export function MobileBoard({
  module,
  onModule,
}: {
  module: ModuleId;
  onModule: (module: ModuleId) => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex gap-1 overflow-x-auto border-b border-line px-2 py-2">
        {MODULES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onModule(item.id)}
            className={cn(
              "h-11 shrink-0 px-3 text-sm",
              module === item.id ? "bg-accent text-bg" : "bg-panel-2 text-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1">
        <ModuleView id={module} />
      </div>
    </div>
  );
}

export function resetLayoutStorage(preset: PresetId) {
  if (typeof window === "undefined") return;
  for (const part of ["outer", "mid", "low", "right"]) {
    window.localStorage.removeItem(`react-resizable-panels:sentra-${preset}-${part}`);
  }
}
