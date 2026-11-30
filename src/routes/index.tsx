import { createFileRoute } from "@tanstack/react-router";
import { TerminalShell } from "@/components/terminal/shell";

export const Route = createFileRoute("/")({ component: TerminalShell });
