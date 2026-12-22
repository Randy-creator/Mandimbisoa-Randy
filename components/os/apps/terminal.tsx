"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useSite } from "@/components/providers";
import { copy as content, profile, socials } from "@/lib/content";
import { folderItems } from "@/lib/file-system";
import { folderIds, type AppId, type FolderId, type WindowTarget } from "@/lib/os";
import { osCopy } from "@/lib/os-copy";
import { useOs, type WindowState } from "../os-provider";
import { setTheme } from "../preferences";
import { useActions } from "../use-actions";
import { WindowFrame } from "../window-frame";

const PROMPT = "randy@portfolio ~ %";
const COMMANDS = [
  "help",
  "whoami",
  "about",
  "ls",
  "open",
  "projects",
  "experience",
  "education",
  "skills",
  "contact",
  "cv",
  "theme",
  "lang",
  "date",
  "clear",
  "exit",
  "sudo",
];

type Line = { id: number; node: ReactNode };

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

function Dir({ children }: { children: ReactNode }) {
  return <span className="font-bold text-[#5ac8fa]">{children}</span>;
}

function Accent({ children }: { children: ReactNode }) {
  return <span className="text-[#ffd60a]">{children}</span>;
}

export function TerminalApp({ win }: { win: WindowState }) {
  const { locale, setLocale } = useSite();
  const os = useOs();
  const actions = useActions();
  const t = content[locale];
  const copy = osCopy[locale];
  const seed = useRef(0);
  const [lines, setLines] = useState<Line[]>(() => [
    { id: -2, node: copy.terminal.welcome(new Date().toLocaleString(locale === "fr" ? "fr-FR" : "en-GB")) },
    { id: -1, node: <span className="text-[#98989d]">{copy.terminal.hint}</span> },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  function resolve(name: string): { target: WindowTarget; label: string } | null {
    const query = normalize(name);
    if (!query) return null;
    if (query === "home" || query === "~" || query === normalize(copy.mac.home))
      return { target: { kind: "app", app: "files" }, label: copy.mac.home };
    const folder = folderIds.find((id) => [id, copy.folders[id]].some((label) => normalize(label) === query));
    if (folder) return { target: { kind: "app", app: "files", folder }, label: copy.folders[folder] };
    const app = (Object.keys(copy.apps) as AppId[]).find((id) => [id, copy.apps[id]].some((label) => normalize(label) === query));
    if (app) return { target: { kind: "app", app }, label: copy.apps[app] };
    if (query === "cv" || query === "cv.pdf") return { target: { kind: "app", app: "preview" }, label: copy.desktop.cv };
    const index = t.projects.items.findIndex((project) => normalize(project.title).startsWith(query));
    if (index >= 0) return { target: { kind: "project", index }, label: t.projects.items[index].title };
    return null;
  }

  function run(raw: string): ReactNode[] {
    const [command = "", ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(" ");

    switch (command.toLowerCase()) {
      case "":
        return [];
      case "help":
        return copy.terminal.help.map(([name, description]) => (
          <span key={name}>
            <Accent>{name.padEnd(20, " ")}</Accent>
            {description}
          </span>
        ));
      case "whoami":
        return [`${profile.fullName}`, t.hero.role];
      case "about":
        return [t.hero.lead, "", `“${t.hero.quote}”`];
      case "ls": {
        if (!arg)
          return [
            <span key="ls">
              {folderIds.map((id) => (
                <Dir key={id}>{copy.folders[id]}/ </Dir>
              ))}
              CV.pdf
            </span>,
          ];
        const folder = folderIds.find((id) => [id, copy.folders[id]].some((label) => normalize(label) === normalize(arg))) as
          FolderId | undefined;
        if (!folder) return [`ls: ${arg}: ${locale === "fr" ? "dossier introuvable" : "no such folder"}`];
        return folderItems(folder, locale).map((item) => `${item.name}  —  ${item.meta}`);
      }
      case "open": {
        const found = resolve(arg);
        if (!found) return [copy.terminal.unknownTarget(arg || "?")];
        os.open(found.target);
        return [copy.terminal.opened(found.label)];
      }
      case "projects":
        return t.projects.items.map((project, i) => (
          <span key={project.title}>
            <Accent>{String(i + 1).padStart(2, "0")}</Accent> {project.title}{" "}
            <span className="text-[#98989d]">— {project.tags.join(", ")}</span>
          </span>
        ));
      case "experience":
        return t.experience.items.map((job) => (
          <span key={job.role}>
            <Accent>{job.period}</Accent> {job.role} <span className="text-[#98989d]">@ {job.org}</span>
          </span>
        ));
      case "education":
        return t.education.items.map((item) => (
          <span key={item.degree}>
            <Accent>{item.period}</Accent> {item.degree} <span className="text-[#98989d]">— {item.school}</span>
          </span>
        ));
      case "skills":
        return t.skills.groups.map((group) => (
          <span key={group.title}>
            <Dir>{group.title}</Dir>: {group.items.map((item) => item.trim()).join(", ")}
          </span>
        ));
      case "contact":
        return [
          `email     ${profile.email}`,
          `${locale === "fr" ? "téléphone" : "phone    "} ${profile.phone}`,
          `github    ${socials.github}`,
          `linkedin  ${socials.linkedin}`,
        ];
      case "cv":
        actions.downloadCv();
        return [copy.terminal.downloading];
      case "theme": {
        const theme = arg === "dark" || arg === "light" ? arg : null;
        if (!theme) return ["theme <light|dark>"];
        setTheme(theme);
        return [copy.terminal.themeSet(theme)];
      }
      case "lang":
        if (arg !== "fr" && arg !== "en") return ["lang <fr|en>"];
        setLocale(arg);
        return [osCopy[arg].terminal.langSet];
      case "date":
        return [
          new Date().toLocaleString(locale === "fr" ? "fr-FR" : "en-GB", {
            timeZone: "Indian/Antananarivo",
            dateStyle: "full",
            timeStyle: "short",
          }),
        ];
      case "sudo":
        return [copy.terminal.sudo];
      case "exit":
        os.close(win.id);
        return [];
      default:
        return [copy.terminal.notFound(command)];
    }
  }

  function submit() {
    const value = input;
    const echo = (
      <span>
        <span className="text-[#30d158]">{PROMPT}</span> {value}
      </span>
    );
    setInput("");
    setCursor(null);
    if (value.trim()) setHistory((previous) => [...previous, value]);
    if (value.trim().toLowerCase() === "clear") {
      setLines([]);
      return;
    }
    const output = run(value);
    setLines((previous) => [
      ...previous,
      ...[echo, ...output].map((node) => {
        seed.current += 1;
        return { id: seed.current, node };
      }),
    ]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      submit();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const [command, ...rest] = input.split(" ");
      if (!rest.length) {
        const match = COMMANDS.filter((name) => name.startsWith(command.toLowerCase()));
        if (match.length === 1) setInput(`${match[0]} `);
        return;
      }
      const names = [
        copy.mac.home,
        ...folderIds.map((id) => copy.folders[id]),
        ...Object.values(copy.apps),
        ...t.projects.items.map((p) => p.title),
      ];
      const match = names.filter((name) => normalize(name).startsWith(normalize(rest.join(" "))));
      if (match.length === 1) setInput(`${command} ${match[0]}`);
      return;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (!history.length) return;
      const next =
        event.key === "ArrowUp" ? (cursor === null ? history.length - 1 : Math.max(0, cursor - 1)) : cursor === null ? null : cursor + 1;
      if (next === null || next >= history.length) {
        setCursor(null);
        setInput("");
        return;
      }
      setCursor(next);
      setInput(history[next]);
    }
  }

  return (
    <WindowFrame win={win} title={`${profile.lastName.toLowerCase()} — zsh — 80×24`}>
      <div
        ref={screen}
        onClick={() => field.current?.focus()}
        className="scroll-area absolute inset-0 bg-[#1e1e1e]/95 p-3 font-mono text-[12.5px] leading-[1.55] text-[#e5e5e7] select-text"
      >
        {lines.map((line) => (
          <div key={line.id} className="break-words whitespace-pre-wrap">
            {line.node === "" ? "\u00a0" : line.node}
          </div>
        ))}
        <label className="flex gap-2">
          <span className="shrink-0 text-[#30d158]">{PROMPT}</span>
          <input
            ref={field}
            data-autofocus
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label={copy.apps.terminal}
            className="min-w-0 flex-1 bg-transparent caret-[#30d158] outline-none"
          />
        </label>
      </div>
    </WindowFrame>
  );
}
