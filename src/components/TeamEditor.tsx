import { useEffect, useId, useRef, useState } from 'react';
import { createMemberId } from '../storage';
import type { AppSettings, TeamMember } from '../types';
import styles from './TeamEditor.module.css';

interface TeamEditorProps {
  open: boolean;
  team: TeamMember[];
  settings: AppSettings;
  onClose: () => void;
  onSave: (team: TeamMember[], settings: AppSettings) => void;
}

type EditorTab = 'list' | 'rows';

function membersToListText(members: TeamMember[]): string {
  return members.map((m) => m.name).join('\n');
}

/** Parse one name per line; commas/semicolons on a line also split. */
function parseListText(text: string): string[] {
  const names: string[] = [];
  const seen = new Set<string>();

  for (const rawLine of text.split(/\r?\n/)) {
    const parts = rawLine.split(/[,;]+/);
    for (const part of parts) {
      const name = part.trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      names.push(name);
    }
  }
  return names;
}

function listTextToMembers(text: string, previous: TeamMember[]): TeamMember[] {
  const names = parseListText(text);
  const unused = [...previous];

  return names.map((name) => {
    const idx = unused.findIndex((m) => m.name.toLowerCase() === name.toLowerCase());
    if (idx >= 0) {
      const [match] = unused.splice(idx, 1);
      return { ...match, name };
    }
    return { id: createMemberId(), name };
  });
}

export function TeamEditor({ open, team, settings, onClose, onSave }: TeamEditorProps) {
  const titleId = useId();
  const listId = useId();
  const [tab, setTab] = useState<EditorTab>('list');
  const [draft, setDraft] = useState<TeamMember[]>(team);
  const [listText, setListText] = useState(() => membersToListText(team));
  const [draftSettings, setDraftSettings] = useState(settings);
  const [newName, setNewName] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      const copy = team.map((m) => ({ ...m }));
      setDraft(copy);
      setListText(membersToListText(copy));
      setDraftSettings({ ...settings });
      setNewName('');
      setTab('list');
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }, [open, team, settings]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open) return null;

  const syncDraftFromList = () => {
    const next = listTextToMembers(listText, draft);
    setDraft(next);
    return next;
  };

  const switchTab = (next: EditorTab) => {
    if (next === 'rows' && tab === 'list') {
      const updated = syncDraftFromList();
      setListText(membersToListText(updated));
    }
    if (next === 'list' && tab === 'rows') {
      setListText(membersToListText(draft));
    }
    setTab(next);
  };

  const updateName = (id: string, name: string) => {
    setDraft((d) => d.map((m) => (m.id === id ? { ...m, name } : m)));
  };

  const remove = (id: string) => {
    setDraft((d) => d.filter((m) => m.id !== id));
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = index + dir;
    if (next < 0 || next >= draft.length) return;
    setDraft((d) => {
      const copy = [...d];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
  };

  const add = () => {
    const name = newName.trim();
    if (!name) return;
    setDraft((d) => [...d, { id: createMemberId(), name }]);
    setNewName('');
  };

  const handleSave = () => {
    const source = tab === 'list' ? listTextToMembers(listText, draft) : draft;
    const cleaned = source
      .map((m) => ({ ...m, name: m.name.trim() }))
      .filter((m) => m.name.length > 0);
    if (cleaned.length === 0) return;
    onSave(cleaned, draftSettings);
    onClose();
  };

  const parsedCount = parseListText(listText).length;
  const canSave =
    tab === 'list' ? parsedCount > 0 : draft.some((m) => m.name.trim().length > 0);

  return (
    <div className={styles.overlay} role="presentation" onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <h2 id={titleId}>Edit Team</h2>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close edit team dialog"
          >
            ×
          </button>
        </header>

        <div className={styles.tabs} role="tablist" aria-label="Team editor mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'list'}
            className={`${styles.tab} ${tab === 'list' ? styles.tabActive : ''}`}
            onClick={() => switchTab('list')}
          >
            Quick List
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'rows'}
            className={`${styles.tab} ${tab === 'rows' ? styles.tabActive : ''}`}
            onClick={() => switchTab('rows')}
          >
            Edit Rows
          </button>
        </div>

        {tab === 'list' && (
          <div className={styles.listPanel} role="tabpanel">
            <label className={styles.listLabel} htmlFor={listId}>
              One name per line — paste or type your roster, then save
            </label>
            <textarea
              id={listId}
              ref={textareaRef}
              className={styles.textarea}
              value={listText}
              onChange={(e) => setListText(e.target.value)}
              rows={12}
              placeholder={'Arturo\nNaresh\nKeesha\nSaeng\n…'}
              spellCheck={false}
            />
            <p className={styles.hint}>
              {parsedCount} member{parsedCount === 1 ? '' : 's'} · also accepts commas
              on a single line
            </p>
          </div>
        )}

        {tab === 'rows' && (
          <div role="tabpanel">
            <ul className={styles.list}>
              {draft.map((member, index) => (
                <li key={member.id} className={styles.row}>
                  <span className={styles.index} aria-hidden="true">
                    {index + 1}
                  </span>
                  <input
                    className={styles.input}
                    type="text"
                    value={member.name}
                    onChange={(e) => updateName(member.id, e.target.value)}
                    aria-label={`Name for position ${index + 1}`}
                  />
                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${member.name} up`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => move(index, 1)}
                      disabled={index === draft.length - 1}
                      aria-label={`Move ${member.name} down`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.danger}`}
                      onClick={() => remove(member.id)}
                      aria-label={`Remove ${member.name}`}
                      disabled={draft.length <= 1}
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className={styles.addRow}>
              <input
                className={styles.input}
                type="text"
                placeholder="New team member"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    add();
                  }
                }}
                aria-label="New team member name"
              />
              <button type="button" className={styles.addBtn} onClick={add}>
                Add
              </button>
            </div>
          </div>
        )}

        <fieldset className={styles.settings}>
          <legend>Settings</legend>
          <label className={styles.checkLabel}>
            <input
              type="checkbox"
              checked={draftSettings.allowConsecutivePole}
              onChange={(e) =>
                setDraftSettings((s) => ({
                  ...s,
                  allowConsecutivePole: e.target.checked,
                }))
              }
            />
            Allow consecutive pole positions
          </label>
        </fieldset>

        <footer className={styles.footer}>
          <button type="button" className={styles.secondary} onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={styles.primary}
            onClick={handleSave}
            disabled={!canSave}
          >
            Save Team
          </button>
        </footer>
      </div>
    </div>
  );
}
