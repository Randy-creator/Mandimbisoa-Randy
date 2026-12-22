"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useSite } from "@/components/providers";
import { windowApp, type AppId } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { AboutApp } from "./apps/about";
import { DocumentApp } from "./apps/document";
import { FilesApp } from "./apps/files";
import { MailApp } from "./apps/mail";
import { NotesApp } from "./apps/notes";
import { PreviewApp } from "./apps/preview";
import { ProjectApp } from "./apps/project";
import { SettingsApp } from "./apps/settings";
import { TerminalApp } from "./apps/terminal";
import { TrashApp } from "./apps/trash";
import { BootScreen, RESTART_EVENT } from "./boot-screen";
import { DesktopIcons } from "./desktop-icons";
import { Dock } from "./dock";
import { MenuBar } from "./menu-bar";
import { MissionControl } from "./mission-control";
import { Notifications } from "./notifications";
import { OsProvider, useOs, type WindowState } from "./os-provider";
import { QuickLook } from "./quick-look";
import { Spotlight } from "./spotlight";
import { Wallpaper } from "./wallpaper";
import { DesktopWidgets } from "./widgets";

const BOOT_KEY = "mr-booted";
const MOBILE_QUERY = "(max-width: 767px)";

const apps: Record<Exclude<AppId, "preview">, (props: { win: WindowState }) => ReactNode> = {
  files: FilesApp,
  notes: NotesApp,
  terminal: TerminalApp,
  mail: MailApp,
  settings: SettingsApp,
  about: AboutApp,
  trash: TrashApp,
};

function AppWindow({ win }: { win: WindowState }) {
  if (win.target.kind === "project") return <ProjectApp win={win} />;
  if (win.target.kind === "doc") return <DocumentApp win={win} />;
  const app = windowApp(win.target);
  if (app === "preview") return <PreviewApp win={win} />;
  const App = apps[app];
  return <App win={win} />;
}

const subscribeNothing = () => () => {};

function useFirstVisit() {
  return useSyncExternalStore(
    subscribeNothing,
    () => !sessionStorage.getItem(BOOT_KEY),
    () => false,
  );
}

function Workspace() {
  const os = useOs();
  const { t, locale } = useSite();
  const firstVisit = useFirstVisit();
  const [booting, setBooting] = useState<boolean | null>(null);
  const welcomed = useRef(false);
  const { notify, open, close } = os;
  const showBoot = booting ?? firstVisit;

  useEffect(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) close("notes");
  }, [close]);

  useEffect(() => {
    const restart = () => setBooting(true);
    window.addEventListener(RESTART_EVENT, restart);
    return () => window.removeEventListener(RESTART_EVENT, restart);
  }, []);

  const finishBoot = useCallback(() => {
    sessionStorage.setItem(BOOT_KEY, "1");
    setBooting(false);
  }, []);

  useEffect(() => {
    if (showBoot || welcomed.current) return;
    const timer = window.setTimeout(() => {
      welcomed.current = true;
      notify({
        title: osCopy[locale].notifications.welcomeTitle,
        body: t.availability,
        action: { label: osCopy[locale].notifications.welcomeAction, run: () => open({ kind: "app", app: "mail" }) },
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [showBoot, notify, open, t.availability, locale]);

  return (
    <>
      <Wallpaper />
      <DesktopIcons />
      <DesktopWidgets />
      <MissionControl />
      <main aria-label="Desktop" className="pointer-events-none fixed inset-0 *:pointer-events-auto">
        {os.windows.map((win) => (
          <AppWindow key={win.id} win={win} />
        ))}
      </main>
      <MenuBar onRestart={() => setBooting(true)} />
      <Dock />
      <QuickLook />
      <Spotlight />
      <Notifications />
      {showBoot ? <BootScreen onDone={finishBoot} /> : null}
    </>
  );
}

export function Desktop() {
  return (
    <OsProvider>
      <Workspace />
    </OsProvider>
  );
}
