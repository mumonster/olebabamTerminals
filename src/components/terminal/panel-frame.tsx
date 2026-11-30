import type { ReactNode } from "react";
import { MODULES, type ModuleId, type SlotId } from "@/lib/market/universe";
import { useTerminal } from "@/lib/terminal/store";

export function PanelFrame({
  title,
  slot,
  tools,
  children,
}: {
  title: string;
  slot?: SlotId;
  tools?: ReactNode;
  children: ReactNode;
}) {
  const current = useTerminal((state) => (slot ? state.slots[slot] : null));
  const setSlot = useTerminal((state) => state.setSlot);

  return (
    <section className="flex h-full min-h-0 flex-col bg-panel">
      <header className="flex h-10 shrink-0 items-center gap-2 border-b border-line px-2">
        <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{title}</h2>
        <div className="ml-auto flex min-w-0 items-center gap-1">
          {tools}
          {slot && current ? (
            <select
              aria-label="Ganti modul panel"
              value={current}
              onChange={(event) => setSlot(slot, event.target.value as ModuleId)}
              className="h-8 max-w-28 truncate bg-transparent text-xs text-fg"
            >
              {MODULES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </section>
  );
}
