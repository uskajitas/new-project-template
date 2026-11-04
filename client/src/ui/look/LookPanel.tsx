// The Look panel: every visual knob of the site, live, shared per
// installation. Opens from the top bar. Tabs: Backgrounds, Colours, Glass,
// Type. Docks, floats, pops out (FloatingPanel).

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { FloatingPanel } from '../modals/FloatingPanel';
import { Section, SectionTitle, Slider, Colour, Toggle, Text, Tabs, Tiny } from './controls';
import { FontPicker } from './FontPicker';
import { useThemeDoc } from './ThemeContext';
import {
  DEFAULT_THEME,
  GLASS_SURFACES,
  BUTTON_KINDS,
  ButtonKind,
  FONT_ROLES,
  ThemeDoc,
  Backdrop,
  Glass,
} from './model';
import { api, idToken } from '../../api';
import { confirmDialog } from '../components/confirm';
import { useAppUser } from '../../auth/UserContext';
import { Button } from '../components/button';
import { Dropdown } from '../components/dropdown';

const TabKeys = [
  'backgrounds',
  'landing',
  'colours',
  'glass',
  'buttons',
  'dashboard',
  'fonts',
  'tooltips',
  'presets',
] as const;
type TabKey = (typeof TabKeys)[number];

const Status = styled.div`
  padding: 6px 12px;
  font-size: 0.7rem;
  color: var(--c-textDim);
  display: flex;
  gap: 8px;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;
const Drop = styled.div<{ $over: boolean }>`
  display: block;
  margin: 6px 0;
  padding: 14px 10px;
  border-radius: 10px;
  text-align: center;
  font-size: 0.74rem;
  cursor: pointer;
  user-select: none;
  border: 2px dashed
    ${({ $over }) => ($over ? 'rgb(var(--c-primary-rgb))' : 'rgba(255,255,255,0.28)')};
  color: rgba(230, 235, 255, 0.85);
  background: ${({ $over }) => ($over ? 'rgba(var(--c-primary-rgb), 0.22)' : 'rgba(0,0,0,0.2)')};
  box-shadow: ${({ $over }) => ($over ? '0 0 18px rgba(var(--c-primary-rgb), 0.45)' : 'none')};
  transition:
    background 0.12s,
    border-color 0.12s;
  * {
    pointer-events: none;
  }
  input {
    display: none;
  }
`;
const Thumb = styled.div<{ $url: string }>`
  height: 64px;
  border-radius: 8px;
  margin: 6px 0;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: url('${({ $url }) => $url}') center / cover;
  position: relative;
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
  }
`;
const Cols = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 10px;
`;

function set<T>(obj: T, path: string, value: any): T {
  const out: any = JSON.parse(JSON.stringify(obj));
  const parts = path.split('.');
  let cur = out;
  for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
  cur[parts[parts.length - 1]] = value;
  return out;
}
function get(obj: any, path: string): any {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}

/** The look's settings in a floating window (uFleet opens it from the account menu). */
export const LookPanel: React.FC<{ open: boolean; onClose(): void }> = ({ open, onClose }) => {
  const { isAdmin } = useAppUser();
  const { scope } = useThemeDoc();
  if (!isAdmin || !open) return null;
  return (
    <FloatingPanel
      storageKey={`look.panel.${scope}.v1`}
      title={scope === 'landing' ? 'Look · landing page' : 'Look · portal'}
      onClose={onClose}
    >
      <LookEditor />
    </FloatingPanel>
  );
};

/** The look's settings, in whatever holds them: the floating window, or a page of its own. They
 *  edit the look in use, which every admin sees at once. */
export const LookEditor: React.FC = () => {
  const [tab, setTab] = useState<TabKey>('backgrounds');
  const { scope, theme, preview, save, reset, dirty } = useThemeDoc();
  const tabs = TabKeys.filter((k) =>
    scope === 'landing'
      ? k !== 'tooltips' && k !== 'dashboard' && k !== 'buttons'
      : k !== 'landing',
  );

  // Sliders preview on every tick and save (debounced) on the same tick;
  // the theme store coalesces the network writes.
  const put = (path: string, value: any) => save(set(theme, path, value));
  const live = (path: string, value: any) => preview(set(theme, path, value));

  return (
    <>
      <Tabs style={{ alignItems: 'center', gap: 8, paddingBottom: 6 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Dropdown
            value={tab}
            onChange={(v) => setTab(v as TabKey)}
            options={tabs.map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))}
            fullWidth
          />
        </div>
        <Tiny
          onClick={async () => {
            if (
              await confirmDialog({
                title: 'Reset every look setting?',
                text: 'Backgrounds, colours, glass, fonts and tooltips go back to the defaults for every admin.\nA snapshot of the current look is kept in Presets, so you can bring it back.',
                ok: 'Reset all',
                danger: true,
              })
            )
              reset();
          }}
          style={{ alignSelf: 'center', marginRight: 4 }}
        >
          reset all
        </Tiny>
      </Tabs>
      <Status>
        {dirty
          ? 'saving…'
          : scope === 'landing'
            ? 'saved · the public landing page, its own look'
            : 'saved · shared with every admin'}
      </Status>
      {tab === 'landing' && <LandingTab theme={theme} put={put} live={live} />}
      {tab === 'backgrounds' && <BackgroundsTab theme={theme} put={put} live={live} />}
      {tab === 'colours' && <ColoursTab theme={theme} put={put} />}
      {tab === 'glass' && <GlassTab theme={theme} put={put} live={live} />}
      {tab === 'buttons' && <ButtonsTab theme={theme} put={put} live={live} />}
      {tab === 'dashboard' && <DashboardTab theme={theme} put={put} live={live} />}
      {tab === 'fonts' && <TypeTab theme={theme} put={put} live={live} />}
      {tab === 'tooltips' && <TooltipTab theme={theme} put={put} live={live} />}
      {tab === 'presets' && <PresetsTab theme={theme} put={put} />}
    </>
  );
};

type P = { theme: ThemeDoc; put(path: string, v: any): void; live?(path: string, v: any): void };

// ── Backgrounds ──────────────────────────────────────────────────────────────
const MediaEditor: React.FC<{ title: string; hint: string; path: string; accept?: string } & P> = ({
  title,
  hint,
  path,
  accept,
  theme,
  put,
  live,
}) => {
  const b: Backdrop = get(theme, path);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState(0);
  const uploadFile = async (f: File) => {
    setBusy(true);
    setErr('');
    setProgress(0);
    try {
      if (f.size > 80 * 1024 * 1024) throw new Error('file is over 80 MB');
      const tok = await idToken();
      const j: any = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/assets');
        if (tok) xhr.setRequestHeader('Authorization', `Bearer ${tok}`);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
          try {
            const r = JSON.parse(xhr.responseText || '{}');
            xhr.status < 300
              ? resolve(r)
              : reject(new Error(r.error || `upload failed (${xhr.status})`));
          } catch {
            reject(new Error(`upload failed (${xhr.status})`));
          }
        };
        xhr.onerror = () => reject(new Error('network error during upload'));
        const fd = new FormData();
        fd.append('file', f);
        xhr.send(fd);
      });
      put(`${path}.media`, { url: j.url, kind: j.kind });
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const l = live || put;
  return (
    <Section>
      <SectionTitle>
        {title}
        <small>{hint}</small>
        <Tiny
          onClick={async () => {
            if (
              await confirmDialog({
                title: 'Reset this section?',
                text: 'Only this section goes back to its defaults. The rest of the look stays.',
                ok: 'Reset section',
                danger: true,
              })
            )
              put(path, get(DEFAULT_THEME, path));
          }}
        >
          reset
        </Tiny>
      </SectionTitle>
      {b.media.kind !== 'none' && b.media.url && (
        <Thumb $url={b.media.kind === 'image' ? b.media.url : ''}>
          {b.media.kind === 'video' && <video src={b.media.url} muted loop autoPlay playsInline />}
        </Thumb>
      )}
      <Drop
        $over={over}
        role="button"
        tabIndex={0}
        onClick={() => fileRef.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = 'copy';
          setOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) uploadFile(f);
        }}
      >
        {busy ? `uploading… ${progress}%` : 'drop an image or video here, or click to choose'}
      </Drop>
      <input
        ref={fileRef}
        type="file"
        accept={accept || 'image/*,video/mp4,video/webm'}
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) uploadFile(f);
          e.target.value = '';
        }}
      />
      {err && <div style={{ color: 'var(--c-danger)', fontSize: '0.72rem' }}>{err}</div>}
      <Text
        label="or URL"
        value={b.media.url}
        placeholder="https://… .jpg / .mp4"
        onChange={(v) =>
          put(`${path}.media`, {
            url: v,
            kind: /\.(mp4|webm)(\?|$)/i.test(v) ? 'video' : v ? 'image' : 'none',
          })
        }
      />
      <Slider
        label="x"
        value={b.posX ?? 50}
        min={0}
        max={100}
        step={1}
        unit="%"
        onChange={(v) => l(`${path}.posX`, v)}
      />
      <Slider
        label="y"
        value={b.posY ?? 50}
        min={0}
        max={100}
        step={1}
        unit="%"
        onChange={(v) => l(`${path}.posY`, v)}
      />
      <Slider
        label="zoom"
        value={b.scale ?? 1}
        min={0}
        max={3}
        step={0.01}
        unit="×"
        onChange={(v) => l(`${path}.scale`, v)}
      />
      <Slider
        label="brightness"
        value={b.brightness}
        min={0}
        max={1.5}
        onChange={(v) => l(`${path}.brightness`, v)}
      />
      <Slider
        label="saturation"
        value={b.saturation}
        min={0}
        max={2}
        onChange={(v) => l(`${path}.saturation`, v)}
      />
      <Slider
        label="contrast"
        value={b.contrast}
        min={0.5}
        max={1.5}
        onChange={(v) => l(`${path}.contrast`, v)}
      />
      <Slider
        label="blur"
        value={b.blur}
        min={0}
        max={20}
        step={1}
        unit="px"
        onChange={(v) => l(`${path}.blur`, v)}
      />
      <Slider
        label="colour tint"
        value={b.tint}
        min={0}
        max={1}
        onChange={(v) => l(`${path}.tint`, v)}
      />
      <Slider
        label="vignette"
        value={b.vignette}
        min={0}
        max={1}
        onChange={(v) => l(`${path}.vignette`, v)}
      />
      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
        <Tiny onClick={() => put(`${path}.media`, { url: '', kind: 'none' })}>no picture</Tiny>
      </div>
    </Section>
  );
};
const BackgroundsTab: React.FC<P> = (p) => (
  <>
    <LogoEditor {...p} />
    <MediaEditor
      title="Page backdrop"
      hint="behind everything; image or video"
      path="backdrop"
      {...p}
    />
    <MediaEditor title="Top bar band" hint="the strip across the top" path="band" {...p} />
  </>
);

// ── Colours ──────────────────────────────────────────────────────────────────
const ColoursTab: React.FC<P> = ({ theme, put }) => {
  const c = theme.colours;
  return (
    <>
      <Section>
        <SectionTitle>
          Accents<small>used everywhere</small>
          <Tiny
            onClick={async () => {
              if (
                await confirmDialog({
                  title: 'Reset this section?',
                  text: 'Only this section goes back to its defaults. The rest of the look stays.',
                  ok: 'Reset section',
                  danger: true,
                })
              )
                put('colours', DEFAULT_THEME.colours);
            }}
          >
            reset
          </Tiny>
        </SectionTitle>
        <Cols>
          <Colour label="primary" value={c.primary} onChange={(v) => put('colours.primary', v)} />
          <Colour label="info" value={c.info} onChange={(v) => put('colours.info', v)} />
          <Colour label="ok / alive" value={c.ok} onChange={(v) => put('colours.ok', v)} />
          <Colour label="warn" value={c.warn} onChange={(v) => put('colours.warn', v)} />
          <Colour label="danger" value={c.danger} onChange={(v) => put('colours.danger', v)} />
          <Colour label="pink" value={c.pink} onChange={(v) => put('colours.pink', v)} />
        </Cols>
      </Section>
      <Section>
        <SectionTitle>Text and page</SectionTitle>
        <Cols>
          <Colour label="text" value={c.text} onChange={(v) => put('colours.text', v)} />
          <Colour label="dim text" value={c.textDim} onChange={(v) => put('colours.textDim', v)} />
          <Colour label="base bg" value={c.bg} onChange={(v) => put('colours.bg', v)} />
        </Cols>
      </Section>
      <Section>
        <SectionTitle>Left menu sections</SectionTitle>
        <Cols>
          <Colour
            label="Workspace"
            value={c.navWorkspace}
            onChange={(v) => put('colours.navWorkspace', v)}
          />
          <Colour label="Agent" value={c.navAgent} onChange={(v) => put('colours.navAgent', v)} />
          <Colour label="Fleet" value={c.navFleet} onChange={(v) => put('colours.navFleet', v)} />
          <Colour
            label="Improvement"
            value={c.navImprovement}
            onChange={(v) => put('colours.navImprovement', v)}
          />
          <Colour
            label="Capabilities"
            value={c.navCapabilities}
            onChange={(v) => put('colours.navCapabilities', v)}
          />
          <Colour
            label="Activity"
            value={c.navActivity}
            onChange={(v) => put('colours.navActivity', v)}
          />
          <Colour label="Docs" value={c.navDocs} onChange={(v) => put('colours.navDocs', v)} />
          <Colour label="Admin" value={c.navAdmin} onChange={(v) => put('colours.navAdmin', v)} />
          <Colour label="Canvas node" value={c.node} onChange={(v) => put('colours.node', v)} />
        </Cols>
      </Section>
    </>
  );
};

// ── Glass ────────────────────────────────────────────────────────────────────
const GlassEditor: React.FC<{ k: keyof ThemeDoc['glass']; label: string; hint: string } & P> = ({
  k,
  label,
  hint,
  theme,
  put,
  live,
}) => {
  const g: Glass = theme.glass[k];
  const l = live || put;
  const [openState, setOpen] = useState(k === 'widget');
  return (
    <Section>
      <SectionTitle style={{ cursor: 'pointer' }} onClick={() => setOpen((o) => !o)}>
        <span style={{ opacity: 0.6, marginRight: 2 }}>{openState ? '⌄' : '›'}</span>
        {label}
        <small>{hint}</small>
        <Tiny
          onClick={async (e) => {
            e.stopPropagation();
            if (
              await confirmDialog({
                title: `Reset ${label} glass?`,
                text: 'Only this surface goes back to its defaults.',
                ok: 'Reset',
                danger: true,
              })
            )
              put(`glass.${k}`, DEFAULT_THEME.glass[k]);
          }}
        >
          reset
        </Tiny>
      </SectionTitle>
      {openState && (
        <>
          <Slider
            label="white fill"
            value={g.opacity}
            min={0}
            max={0.6}
            onChange={(v) => l(`glass.${k}.opacity`, v)}
          />
          <Slider
            label="dark fill"
            value={g.dark}
            min={0}
            max={0.85}
            onChange={(v) => l(`glass.${k}.dark`, v)}
          />
          <Slider
            label="blur"
            value={g.blur}
            min={0}
            max={50}
            step={1}
            unit="px"
            onChange={(v) => l(`glass.${k}.blur`, v)}
          />
          <Slider
            label="saturation"
            value={g.saturation}
            min={1}
            max={2.5}
            onChange={(v) => l(`glass.${k}.saturation`, v)}
          />
          <Slider
            label="border"
            value={g.border}
            min={0}
            max={1}
            onChange={(v) => l(`glass.${k}.border`, v)}
          />
          <Slider
            label="sheen"
            value={g.sheen}
            min={0}
            max={1}
            onChange={(v) => l(`glass.${k}.sheen`, v)}
          />
          <Slider
            label="radius"
            value={g.radius}
            min={0}
            max={28}
            step={1}
            unit="px"
            onChange={(v) => l(`glass.${k}.radius`, v)}
          />
        </>
      )}
    </Section>
  );
};
// ── Buttons ──────────────────────────────────────────────────────────────────
const ButtonEditor: React.FC<{ k: ButtonKind; label: string; hint: string } & P> = ({
  k,
  label,
  hint,
  theme,
  put,
  live,
}) => {
  const b = theme.buttons[k];
  const l = live || put;
  const [open, setOpen] = useState(k === 'primary');
  return (
    <Section>
      <SectionTitle style={{ cursor: 'pointer' }} onClick={() => setOpen((o) => !o)}>
        <span style={{ opacity: 0.6, marginRight: 2 }}>{open ? '⌄' : '›'}</span>
        {label}
        <small>{hint}</small>
        <Tiny
          onClick={(e) => {
            e.stopPropagation();
            put(`buttons.${k}`, DEFAULT_THEME.buttons[k]);
          }}
        >
          reset
        </Tiny>
      </SectionTitle>
      {open && (
        <>
          <Colour label="colour" value={b.colour} onChange={(v) => put(`buttons.${k}.colour`, v)} />
          <Colour label="text" value={b.text} onChange={(v) => put(`buttons.${k}.text`, v)} />
          <Slider
            label="fill"
            value={b.fill}
            min={0}
            max={1}
            onChange={(v) => l(`buttons.${k}.fill`, v)}
          />
          <Slider
            label="border"
            value={b.border}
            min={0}
            max={1}
            onChange={(v) => l(`buttons.${k}.border`, v)}
          />
          <Slider
            label="glow"
            value={b.glow}
            min={0}
            max={1}
            onChange={(v) => l(`buttons.${k}.glow`, v)}
          />
          <Toggle label="glass" value={b.glass} onChange={(v) => put(`buttons.${k}.glass`, v)} />
        </>
      )}
    </Section>
  );
};
const ButtonsTab: React.FC<P> = (p) => {
  const b = p.theme.buttons;
  const l = p.live || p.put;
  return (
    <>
      <Section>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '4px 0 8px' }}>
          <Button $variant="primary">Save</Button>
          <Button $variant="secondary">Edit</Button>
          <Button $variant="alt">Cancel</Button>
          <Button $variant="danger">Remove</Button>
        </div>
        <Slider
          label="radius"
          value={b.radius}
          min={0}
          max={24}
          step={1}
          unit="px"
          onChange={(v) => l('buttons.radius', v)}
        />
        <Slider
          label="width pad"
          value={b.padX}
          min={4}
          max={32}
          step={1}
          unit="px"
          onChange={(v) => l('buttons.padX', v)}
        />
        <Slider
          label="height pad"
          value={b.padY}
          min={2}
          max={20}
          step={1}
          unit="px"
          onChange={(v) => l('buttons.padY', v)}
        />
        <Slider
          label="text size"
          value={b.fontSize}
          min={0.7}
          max={1.2}
          unit="rem"
          onChange={(v) => l('buttons.fontSize', v)}
        />
        <Slider
          label="weight"
          value={b.weight}
          min={300}
          max={900}
          step={100}
          onChange={(v) => l('buttons.weight', v)}
        />
        <Toggle
          label="uppercase"
          value={b.uppercase}
          onChange={(v) => p.put('buttons.uppercase', v)}
        />
      </Section>
      {BUTTON_KINDS.map((k) => (
        <ButtonEditor key={k.key} k={k.key} label={k.label} hint={k.hint} {...p} />
      ))}
    </>
  );
};

const GlassTab: React.FC<P> = (p) => (
  <>
    {GLASS_SURFACES.map((s) => (
      <GlassEditor key={s.key} k={s.key} label={s.label} hint={s.hint} {...p} />
    ))}
    <Section>
      <SectionTitle>
        Canvas<small>grid and wires</small>
        <Tiny onClick={() => p.put('canvas', DEFAULT_THEME.canvas)}>reset</Tiny>
      </SectionTitle>
      <Slider
        label="grid dots"
        value={p.theme.canvas.gridAlpha}
        min={0}
        max={0.8}
        onChange={(v) => (p.live || p.put)('canvas.gridAlpha', v)}
      />
      <Slider
        label="wire opacity"
        value={p.theme.canvas.edgeAlpha}
        min={0.2}
        max={1}
        onChange={(v) => (p.live || p.put)('canvas.edgeAlpha', v)}
      />
    </Section>
  </>
);

// ── Fonts ────────────────────────────────────────────────────────────────────
const Sample = styled.div<{ $role: 'heading' | 'body' | 'mono' }>`
  margin: 6px 0 2px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.25);
  color: #fff;
  font-family: var(--font-${({ $role }) => $role});
  ${({ $role }) =>
    $role === 'heading'
      ? 'font-size: 1.15rem; font-weight: var(--heading-weight); letter-spacing: var(--heading-tracking);'
      : $role === 'mono'
        ? 'font-size: 0.8rem;'
        : 'font-size: 0.88rem;'}
  line-height: 1.35;
  overflow-wrap: anywhere;
`;
const SAMPLES = {
  heading: 'Node visualizer · Health · i7-1080',
  body: 'A node pushes a heartbeat to the control plane every ten seconds; the wire pulses once.',
  mono: 'node_bafa1ca2 · 18:44:32 · register.ack · 38 ms',
};
const TypeTab: React.FC<P> = ({ theme, put, live }) => {
  const l = live || put;
  return (
    <>
      <Section>
        <SectionTitle>
          Font roles<small>a UI mixes two or three · every font on Google Fonts</small>
          <Tiny
            onClick={async () => {
              if (
                await confirmDialog({
                  title: 'Reset this section?',
                  text: 'Only this section goes back to its defaults. The rest of the look stays.',
                  ok: 'Reset section',
                  danger: true,
                })
              )
                put('fonts', DEFAULT_THEME.fonts);
            }}
          >
            reset
          </Tiny>
        </SectionTitle>
        {FONT_ROLES.map((r) => (
          <div key={r.key} style={{ margin: '8px 0 14px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: 4,
              }}
            >
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>{r.label}</span>
              <span style={{ fontSize: '0.68rem', color: 'var(--c-textDim)' }}>{r.hint}</span>
            </div>
            <FontPicker value={theme.fonts[r.key]} onChange={(v) => put(`fonts.${r.key}`, v)} />
            <Sample $role={r.key}>{SAMPLES[r.key]}</Sample>
          </div>
        ))}
      </Section>
      <Section>
        <SectionTitle>Headings</SectionTitle>
        <Slider
          label="weight"
          value={theme.fonts.headingWeight}
          min={400}
          max={900}
          step={100}
          onChange={(v) => l('fonts.headingWeight', v)}
        />
        <Slider
          label="tracking"
          value={theme.fonts.headingTracking}
          min={-0.04}
          max={0.2}
          step={0.005}
          unit="em"
          onChange={(v) => l('fonts.headingTracking', v)}
        />
        <Toggle
          label="uppercase section and table headers"
          value={theme.fonts.uppercaseHeaders}
          onChange={(v) => put('fonts.uppercaseHeaders', v)}
        />
      </Section>
      <Section>
        <SectionTitle>
          Size and depth
          <Tiny
            onClick={async () => {
              if (
                await confirmDialog({
                  title: 'Reset this section?',
                  text: 'Only this section goes back to its defaults. The rest of the look stays.',
                  ok: 'Reset section',
                  danger: true,
                })
              )
                put('type', DEFAULT_THEME.type);
            }}
          >
            reset
          </Tiny>
        </SectionTitle>
        <Slider
          label="base size"
          value={theme.type.fontSize}
          min={12}
          max={18}
          step={0.5}
          unit="px"
          onChange={(v) => l('type.fontSize', v)}
        />
        <Slider
          label="text shadow"
          value={theme.type.textShadow}
          min={0}
          max={1}
          onChange={(v) => l('type.textShadow', v)}
        />
      </Section>
    </>
  );
};

// ── Tooltips ─────────────────────────────────────────────────────────────────
/** The fleet dashboard's own glass: its zones, the cells of its matrices, and the talk window. */
const DashboardTab: React.FC<P> = (p) => (
  <>
    <GlassEditor k="dashZone" label="Zones" hint="every zone of the dashboard" {...p} />
    <GlassEditor k="dashCell" label="Cells" hint="tools, agents, slots, menus" {...p} />
    <GlassEditor k="dashTalk" label="Talk window" hint="the thread over the dashboard" {...p} />
    <Section>
      <SectionTitle>
        Grid<small>slots, lines and gaps</small>
        <Tiny onClick={() => p.put('dashboard', DEFAULT_THEME.dashboard)}>reset</Tiny>
      </SectionTitle>
      <Slider
        label="empty slots"
        value={p.theme.dashboard.hole}
        min={0}
        max={0.15}
        step={0.002}
        onChange={(v) => (p.live || p.put)('dashboard.hole', v)}
      />
      <Slider
        label="screen lines"
        value={p.theme.dashboard.line}
        min={0}
        max={0.3}
        step={0.005}
        onChange={(v) => (p.live || p.put)('dashboard.line', v)}
      />
      <Slider
        label="time lines"
        value={p.theme.dashboard.grid}
        min={0}
        max={0.3}
        step={0.005}
        onChange={(v) => (p.live || p.put)('dashboard.grid', v)}
      />
      <Slider
        label="label fill"
        value={p.theme.dashboard.label}
        min={0}
        max={0.15}
        step={0.002}
        onChange={(v) => (p.live || p.put)('dashboard.label', v)}
      />
      <Slider
        label="zone gap"
        value={p.theme.dashboard.zoneGap}
        min={0}
        max={16}
        step={1}
        unit="px"
        onChange={(v) => (p.live || p.put)('dashboard.zoneGap', v)}
      />
      <Slider
        label="cell gap"
        value={p.theme.dashboard.cellGap}
        min={0}
        max={8}
        step={1}
        unit="px"
        onChange={(v) => (p.live || p.put)('dashboard.cellGap', v)}
      />
      <Slider
        label="blocks"
        value={p.theme.dashboard.bar}
        min={0.1}
        max={1}
        onChange={(v) => (p.live || p.put)('dashboard.bar', v)}
      />
    </Section>
  </>
);

const TooltipTab: React.FC<P> = ({ theme, put, live }) => {
  const l = live || put;
  return (
    <>
      <Section>
        <SectionTitle>
          Behaviour
          <Tiny
            onClick={async () => {
              if (
                await confirmDialog({
                  title: 'Reset this section?',
                  text: 'Only this section goes back to its defaults. The rest of the look stays.',
                  ok: 'Reset section',
                  danger: true,
                })
              )
                put('tooltip', DEFAULT_THEME.tooltip);
            }}
          >
            reset
          </Tiny>
        </SectionTitle>
        <Slider
          label="delay"
          value={theme.tooltip.delayMs}
          min={0}
          max={1500}
          step={50}
          unit="ms"
          onChange={(v) => put('tooltip.delayMs', v)}
        />
        <Slider
          label="font size"
          value={theme.tooltip.fontSize}
          min={0.6}
          max={1.1}
          step={0.02}
          unit="rem"
          onChange={(v) => l('tooltip.fontSize', v)}
        />
        <Slider
          label="max width"
          value={theme.tooltip.maxWidth}
          min={160}
          max={560}
          step={10}
          unit="px"
          onChange={(v) => l('tooltip.maxWidth', v)}
        />
        <Slider
          label="padding x"
          value={theme.tooltip.padX}
          min={4}
          max={20}
          step={1}
          unit="px"
          onChange={(v) => l('tooltip.padX', v)}
        />
        <Slider
          label="padding y"
          value={theme.tooltip.padY}
          min={2}
          max={14}
          step={1}
          unit="px"
          onChange={(v) => l('tooltip.padY', v)}
        />
        <div style={{ marginTop: 8, fontSize: '0.74rem' }}>
          Hover me:{' '}
          <span
            title="This is the glass tooltip. Delay, size and glass are yours."
            style={{ textDecoration: 'underline dotted', cursor: 'help' }}
          >
            a sample hint
          </span>
        </div>
      </Section>
      <GlassEditor
        k="tooltip"
        label="Tooltip glass"
        hint="fill, blur, border, radius"
        theme={theme}
        put={put}
        live={live}
      />
    </>
  );
};

// ── Presets: save, restore, export, import. Hard to lose a look. ────────────
interface Snap {
  id: number;
  ts: string;
  by: string;
  label: string;
  kind: 'auto' | 'preset';
}
const SnapRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 6px;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 0.76rem;
  .l {
    color: #fff;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .m {
    display: block;
    color: var(--c-textDim);
    font-size: 0.68rem;
    font-weight: 400;
  }
`;
const PresetsTab: React.FC<P> = ({ theme, put }) => {
  const { save } = useThemeDoc();
  const [snaps, setSnaps] = useState<Snap[]>([]);
  const [label, setLabel] = useState('');
  const load = () =>
    api
      .get<Snap[]>('/api/theme/history')
      .then(setSnaps)
      .catch(() => {});
  useEffect(() => {
    load();
  }, []); // eslint-disable-line
  const savePreset = async () => {
    const l = label.trim() || `Look ${new Date().toLocaleString()}`;
    await api.post('/api/theme/presets', { label: l, theme });
    setLabel('');
    load();
  };
  const restore = async (s: Snap) => {
    if (
      !(await confirmDialog({
        title: `Restore "${s.label || 'auto snapshot'}"?`,
        text: `From ${new Date(s.ts).toLocaleString()} by ${s.by}. The current look is kept as an auto snapshot first.`,
        ok: 'Restore',
      }))
    )
      return;
    const full = await api.get<{ theme: any }>(`/api/theme/history/${s.id}`);
    save(full.theme);
  };
  const remove = async (s: Snap) => {
    if (
      !(await confirmDialog({
        title: `Delete "${s.label || 'auto snapshot'}"?`,
        text: 'This removes the saved copy. The current look is not affected.',
        ok: 'Delete',
        danger: true,
      }))
    )
      return;
    await api.del(`/api/theme/history/${s.id}`);
    load();
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `look-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const importJson = (f: File) => {
    const r = new FileReader();
    r.onload = async () => {
      try {
        const t = JSON.parse(String(r.result));
        if (
          await confirmDialog({
            title: 'Import this look?',
            text: `From ${f.name}. The current look is kept as an auto snapshot first.`,
            ok: 'Import',
          })
        )
          save(t);
      } catch {
        alert('not a valid look file');
      }
    };
    r.readAsText(f);
  };
  const presets = snaps.filter((s) => s.kind === 'preset');
  const autos = snaps.filter((s) => s.kind === 'auto');
  return (
    <>
      <Section>
        <SectionTitle>
          Save the current look<small>as a named preset</small>
        </SectionTitle>
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="name, e.g. demo night"
            style={{
              flex: 1,
              padding: '6px 9px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(0,0,0,0.3)',
              color: '#fff',
              fontSize: '0.8rem',
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') savePreset();
            }}
          />
          <Tiny onClick={savePreset}>save preset</Tiny>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          <Tiny onClick={exportJson}>export .json</Tiny>
          <label>
            <Tiny as="span" style={{ cursor: 'pointer' }}>
              import .json
            </Tiny>
            <input
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importJson(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </Section>
      <Section>
        <SectionTitle>
          Presets<small>{presets.length}</small>
        </SectionTitle>
        {presets.length === 0 && (
          <div style={{ fontSize: '0.74rem', color: 'var(--c-textDim)' }}>none yet</div>
        )}
        {presets.map((s) => (
          <SnapRow key={s.id}>
            <span className="l">
              {s.label}
              <span className="m">
                {new Date(s.ts).toLocaleString()} · {s.by}
              </span>
            </span>
            <Tiny onClick={() => restore(s)}>restore</Tiny>
            <Tiny onClick={() => remove(s)}>✕</Tiny>
          </SnapRow>
        ))}
      </Section>
      <Section>
        <SectionTitle>
          Auto snapshots<small>every save, one per minute, last 200</small>
        </SectionTitle>
        {autos.slice(0, 30).map((s) => (
          <SnapRow key={s.id}>
            <span className="l">
              {new Date(s.ts).toLocaleString()}
              <span className="m">{s.by}</span>
            </span>
            <Tiny onClick={() => restore(s)}>restore</Tiny>
            <Tiny onClick={() => remove(s)}>✕</Tiny>
          </SnapRow>
        ))}
      </Section>
    </>
  );
};

// ── Landing: its own media and rhythm ───────────────────────────────────────
// The mark. Stored in both looks (portal and landing) under landing.logo;
// the login page and the portal top bar read the portal copy.
const LogoEditor: React.FC<P> = ({ theme, put }) => {
  const L = theme.landing;
  const fileRef = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  const uploadLogo = async (f: File) => {
    setErr('');
    try {
      const tok = await idToken();
      const fd = new FormData();
      fd.append('file', f);
      const r = await fetch('/api/assets', {
        method: 'POST',
        headers: tok ? { Authorization: `Bearer ${tok}` } : {},
        body: fd,
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'upload failed');
      put('landing.logo', { url: j.url, kind: 'image' });
    } catch (e: any) {
      setErr(e.message);
    }
  };
  return (
    <Section>
      <SectionTitle>
        Logo<small>nav and footer mark; transparent PNG or SVG works best</small>
      </SectionTitle>
      {L.logo.kind === 'image' && L.logo.url && (
        <Thumb
          $url={L.logo.url}
          style={{
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundColor: 'rgba(0,0,0,0.3)',
          }}
        />
      )}
      <div style={{ display: 'flex', gap: 6 }}>
        <Tiny onClick={() => fileRef.current?.click()}>upload logo</Tiny>
        {L.logo.url && (
          <Tiny onClick={() => put('landing.logo', { url: '', kind: 'none' })}>
            use the built-in mark
          </Tiny>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) uploadLogo(f);
          e.target.value = '';
        }}
      />
      {err && <div style={{ color: 'var(--c-danger)', fontSize: '0.72rem' }}>{err}</div>}
    </Section>
  );
};

const LandingTab: React.FC<P> = (p) => {
  const { theme, put, live } = p;
  const l = live || put;
  const L = theme.landing;
  return (
    <>
      <LogoEditor theme={theme} put={put} />
      <Section>
        <SectionTitle>
          Rhythm<small>sizes and spacing of the page</small>
        </SectionTitle>
        <Slider
          label="hero visual height"
          value={L.heroHeight}
          min={360}
          max={760}
          step={10}
          unit="px"
          onChange={(v) => l('landing.heroHeight', v)}
        />
        <Slider
          label="section gap"
          value={L.sectionGap}
          min={40}
          max={180}
          step={4}
          unit="px"
          onChange={(v) => l('landing.sectionGap', v)}
        />
        <Slider
          label="content width"
          value={L.maxWidth}
          min={960}
          max={1440}
          step={10}
          unit="px"
          onChange={(v) => l('landing.maxWidth', v)}
        />
        <Slider
          label="hero veil"
          value={L.heroVeil}
          min={0}
          max={0.9}
          step={0.01}
          onChange={(v) => l('landing.heroVeil', v)}
        />
      </Section>
      <Section>
        <SectionTitle>
          Bands<small>how the section stills mix with the page</small>
        </SectionTitle>
        <Toggle
          label="blend lights into the backdrop (screen)"
          value={(L.bandBlend || 'screen') === 'screen'}
          onChange={(v) => put('landing.bandBlend', v ? 'screen' : 'normal')}
        />
        <Slider
          label="still opacity"
          value={L.bandOpacity ?? 0.85}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => l('landing.bandOpacity', v)}
        />
        <Slider
          label="edge fade"
          value={L.bandFade ?? 140}
          min={0}
          max={400}
          step={5}
          unit="px"
          onChange={(v) => l('landing.bandFade', v)}
        />
        <Slider
          label="copy-side veil"
          value={L.bandVeil ?? 0.7}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => l('landing.bandVeil', v)}
        />
      </Section>
      <MediaEditor
        title="Hero media"
        hint="video loop or image behind the hero; the page backdrop shows when empty"
        path="landing.heroVideo"
        {...p}
      />
      <MediaEditor
        title="How it works image"
        hint="still beside the four steps"
        path="landing.imageHow"
        accept="image/*"
        {...p}
      />
      <MediaEditor
        title="Architecture section image"
        hint="full-width still behind Architecture"
        path="landing.imageArchitecture"
        accept="image/*"
        {...p}
      />
      <MediaEditor
        title="Reliability section image"
        hint="full-width still behind Reliability model"
        path="landing.imageReliability"
        accept="image/*"
        {...p}
      />
    </>
  );
};
