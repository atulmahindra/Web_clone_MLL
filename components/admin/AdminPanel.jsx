"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import {
  Alert, AppBar, Box, Button, ButtonBase, Card, CardActionArea, CardContent, CardHeader, Chip, Divider, Drawer,
  IconButton, InputAdornment, Link, List, ListItemButton, ListItemIcon, ListItemText, Snackbar,
  Stack, TextField, Toolbar, Tooltip, Typography, MenuItem, useMediaQuery,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ArticleIcon from "@mui/icons-material/Article";
import ViewHeadlineIcon from "@mui/icons-material/ViewHeadline";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import LogoutIcon from "@mui/icons-material/Logout";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import SaveIcon from "@mui/icons-material/Save";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const DRAWER_WIDTH = 240;
const MINI_WIDTH = 68;
const NAV_BG = "#1d2327";
const NAV_KEY = "admin-nav-collapsed";
const BLOCK_TYPES = ["heading", "paragraph", "image", "documents", "cards", "carousel", "feature", "stories", "solutions", "intro", "logoCards", "insights", "people", "investor", "join", "connect"];
const BLOCK_DEFAULTS = {
  heading: { text: "", level: 2, align: "left" },
  paragraph: { text: "" },
  image: { src: "", height: 80 },
  documents: { items: [] },
  cards: { items: [] },
  carousel: { interval: 6000, slides: [] },
  feature: { image: "", imageAlt: "", imageWidth: 120, imageSide: "left", text: "", linkLabel: "Read More", linkHref: "" },
  stories: { background: "", panelImage: "", panelImageAlt: "", panelLabel: "View All", panelHref: "", tabs: [{ label: "Customers", items: [] }] },
  solutions: { headingAccent: "", heading: "", interval: 3000, items: [] },
  intro: { headingAccent: "", heading: "", text: "" },
  logoCards: { background: "", items: [] },
  insights: { headingAccent: "", heading: "", tabs: [] },
  people: { headingAccent: "", heading: "", text: "", linkLabel: "Read More", linkHref: "", interval: 6000, items: [] },
  investor: { headingAccent: "", heading: "", image: "", imageAlt: "", stats: [], linkLabel: "Know More", linkHref: "" },
  join: { headingAccent: "", heading: "", text: "", image: "", imageAlt: "", linkLabel: "Join Us", linkHref: "" },
  connect: { headingAccent: "", heading: "", background: "", items: [] },
};
const EMPTY_CONTACT = { icon: "", title: "", email: "", buttonLabel: "", buttonHref: "" };
const EMPTY_PERSON = { image: "", quote: "", name: "", role: "", href: "" };
const EMPTY_STAT = { label: "", value: "", unit: "", note: "" };
const EMPTY_INSIGHT_TAB = { label: "New tab", featured: { image: "", title: "", href: "" }, moreLabel: "View More", moreHref: "", items: [] };
const EMPTY_INSIGHT = { image: "", title: "", href: "" };
const EMPTY_LOGO_CARD = { logo: "", logoAlt: "", text: "", linkLabel: "Read More", linkHref: "" };
const EMPTY_STORY = { image: "", title: "", name: "", role: "", href: "" };
const EMPTY_SOLUTION = { image: "", icon: "", title: "", text: "", href: "" };
const EMPTY_SLIDE = { image: "", title: "", subtitle: "", titleImage: "", buttonLabel: "Know More", buttonHref: "" };
const MENU = [
  { key: "dashboard", label: "Dashboard", icon: <DashboardIcon /> },
  { key: "pages", label: "Pages", icon: <ArticleIcon /> },
  { key: "site", label: "Header & footer", icon: <ViewHeadlineIcon /> },
  { key: "images", label: "Media", icon: <PhotoLibraryIcon /> },
];

async function uploadFile(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Upload failed");
  return json.src;
}

function slugify(s) {
  return s.toLowerCase().trim().replace(/[^a-z0-9/]+/g, "-").replace(/^-+|-+$/g, "");
}

function ImageField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <Stack spacing={1}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
        <TextField
          label={label}
          size="small"
          fullWidth
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/file.png or https://…"
        />
        <Button variant="outlined" component="label" startIcon={<FileUploadIcon />} disabled={busy} sx={{ whiteSpace: "nowrap", minWidth: 120 }}>
          {busy ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setBusy(true);
              setErr("");
              try {
                onChange(await uploadFile(f));
              } catch (x) {
                setErr(x.message);
              } finally {
                setBusy(false);
                e.target.value = "";
              }
            }}
          />
        </Button>
      </Stack>
      {err && <Alert severity="error">{err}</Alert>}
      {value && (
        <Box component="img" src={value} alt="" loading="lazy" decoding="async" sx={{ maxHeight: 90, alignSelf: "flex-start", border: "1px solid", borderColor: "divider", p: 0.5, bgcolor: "#fff" }} />
      )}
    </Stack>
  );
}

function ListEditor({ items, onChange, fields, addLabel }) {
  return (
    <Stack spacing={1}>
      {items.map((it, i) => (
        <Stack key={i} direction="row" spacing={1} alignItems="center">
          {fields.map((f) => (
            <TextField
              key={f.key}
              size="small"
              fullWidth
              label={f.label}
              value={it[f.key] || ""}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...it, [f.key]: e.target.value };
                onChange(next);
              }}
            />
          ))}
          <IconButton aria-label="Remove" color="error" onClick={() => onChange(items.filter((_, j) => j !== i))}>
            <DeleteIcon />
          </IconButton>
        </Stack>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => onChange([...items, Object.fromEntries(fields.map((f) => [f.key, ""]))])}>
          Add {addLabel}
        </Button>
      </Box>
    </Stack>
  );
}

// Edits for an array field (blocks, slides, tabs, items…), plus which of its cards are open.
// Cards start closed and only render their fields when opened, so long pages stay fast.
function useList(items, setItems) {
  const [open, setOpen] = useState(() => new Set());
  return {
    openCount: open.size,
    isOpen: (i) => open.has(i),
    toggle: (i) => setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    }),
    closeAll: () => setOpen(new Set()),
    patch: (i, p) => setItems(items.map((x, j) => (j === i ? { ...x, ...p } : x))),
    move: (i, d) => {
      const next = [...items];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      setItems(next);
      setOpen((s) => {
        const n = new Set(s);
        n.delete(i);
        n.delete(i + d);
        if (s.has(i)) n.add(i + d);
        if (s.has(i + d)) n.add(i);
        return n;
      });
    },
    remove: (i) => {
      setItems(items.filter((_, j) => j !== i));
      setOpen((s) => new Set([...s].filter((j) => j !== i).map((j) => (j > i ? j - 1 : j))));
    },
    add: (item) => {
      setItems([...items, item]);
      setOpen((s) => new Set(s).add(items.length));
    },
  };
}

function CardTitle({ children, sub }) {
  return (
    <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>
      {children}
      {sub ? <Box component="span" sx={{ color: "text.secondary", fontWeight: 400 }}> · {sub}</Box> : null}
    </Typography>
  );
}

// A card that shows one header line and opens to show its fields.
function ItemCard({ title, noun, index, total, list, tone = "grey.50", children }) {
  const open = list.isOpen(index);
  const bodyId = useId();
  return (
    <Card variant="outlined" sx={{ bgcolor: tone }}>
      <Stack direction="row" alignItems="center" sx={{ pr: 0.5 }}>
        <ButtonBase
          onClick={() => list.toggle(index)}
          aria-expanded={open}
          aria-controls={open ? bodyId : undefined}
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 44,
            justifyContent: "flex-start",
            gap: 1,
            px: 1.5,
            py: 1,
            textAlign: "left",
            "&:hover": { bgcolor: "action.hover" },
            "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
          }}
        >
          <ChevronRightIcon fontSize="small" sx={{ flexShrink: 0, color: "text.secondary", transition: "transform .2s", transform: open ? "rotate(90deg)" : "none" }} />
          {title}
        </ButtonBase>
        <IconButton size="small" aria-label={`Move ${noun} up`} disabled={index === 0} onClick={() => list.move(index, -1)}><ArrowUpwardIcon fontSize="small" /></IconButton>
        <IconButton size="small" aria-label={`Move ${noun} down`} disabled={index === total - 1} onClick={() => list.move(index, 1)}><ArrowDownwardIcon fontSize="small" /></IconButton>
        <IconButton size="small" aria-label={`Remove ${noun}`} color="error" onClick={() => list.remove(index)}><DeleteIcon fontSize="small" /></IconButton>
      </Stack>
      {open && (
        <CardContent id={bodyId} sx={{ pt: 1, display: "flex", flexDirection: "column", gap: 2, "&:last-child": { pb: 2 } }}>
          {children}
        </CardContent>
      )}
    </Card>
  );
}

function SlidesEditor({ block, onChange }) {
  const slides = block.slides || [];
  const list = useList(slides, (next) => onChange({ ...block, slides: next }));
  const setSlide = list.patch;

  return (
    <Stack spacing={2}>
      <TextField
        size="small"
        type="number"
        label="Seconds per slide"
        value={(block.interval || 6000) / 1000}
        onChange={(e) => onChange({ ...block, interval: Math.max(2, Number(e.target.value) || 6) * 1000 })}
        inputProps={{ min: 2, step: 1 }}
        sx={{ maxWidth: 180 }}
      />
      {slides.map((s, i) => (
        <ItemCard key={i} index={i} total={slides.length} list={list} noun="slide" title={<CardTitle sub={s.title}>Slide {i + 1}</CardTitle>}>
            <ImageField label="Background image (wide, e.g. 2560×765)" value={s.image} onChange={(image) => setSlide(i, { image })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Title" value={s.title || ""} onChange={(e) => setSlide(i, { title: e.target.value })} />
              <TextField size="small" fullWidth label="Subtitle (optional)" value={s.subtitle || ""} onChange={(e) => setSlide(i, { subtitle: e.target.value })} />
            </Stack>
            <ImageField label="Title image (optional, shown instead of the title text)" value={s.titleImage} onChange={(titleImage) => setSlide(i, { titleImage })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Button text" value={s.buttonLabel || ""} onChange={(e) => setSlide(i, { buttonLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Button link" value={s.buttonHref || ""} onChange={(e) => setSlide(i, { buttonHref: e.target.value })} helperText="Leave empty to hide the button" />
            </Stack>
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_SLIDE })}>Add slide</Button>
      </Box>
    </Stack>
  );
}

function StoriesTabBody({ tab, onChange }) {
  const items = tab.items || [];
  const list = useList(items, (next) => onChange({ items: next }));
  const setItem = list.patch;

  return (
    <>
      <TextField size="small" fullWidth label="Tab name" value={tab.label || ""} onChange={(e) => onChange({ label: e.target.value })} />
      {items.map((it, i) => (
        <ItemCard key={i} index={i} total={items.length} list={list} noun="story" tone="background.paper" title={<CardTitle sub={it.title}>Story {i + 1}</CardTitle>}>
          <ImageField label="Image (465×320)" value={it.image} onChange={(image) => setItem(i, { image })} />
          <TextField size="small" fullWidth label="Title" value={it.title || ""} onChange={(e) => setItem(i, { title: e.target.value })} />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" fullWidth label="Person name (optional)" value={it.name || ""} onChange={(e) => setItem(i, { name: e.target.value })} />
            <TextField size="small" fullWidth label="Department (optional)" value={it.role || ""} onChange={(e) => setItem(i, { role: e.target.value })} />
          </Stack>
          <TextField size="small" fullWidth label="Read More link" value={it.href || ""} onChange={(e) => setItem(i, { href: e.target.value })} />
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_STORY })}>Add story</Button>
      </Box>
    </>
  );
}

function StoriesEditor({ block, onChange }) {
  const tabs = block.tabs || [];
  const tabList = useList(tabs, (next) => onChange({ ...block, tabs: next }));

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">Left panel</Typography>
      <ImageField label="Panel image (tall, e.g. 800×1023)" value={block.panelImage} onChange={(panelImage) => onChange({ ...block, panelImage })} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Panel image description" value={block.panelImageAlt || ""} onChange={(e) => onChange({ ...block, panelImageAlt: e.target.value })} />
        <TextField size="small" fullWidth label="Button text" value={block.panelLabel || ""} onChange={(e) => onChange({ ...block, panelLabel: e.target.value })} />
        <TextField size="small" fullWidth label="Button link" value={block.panelHref || ""} onChange={(e) => onChange({ ...block, panelHref: e.target.value })} />
      </Stack>
      <ImageField label="Section background (optional)" value={block.background} onChange={(background) => onChange({ ...block, background })} />

      {tabs.map((t, ti) => (
        <ItemCard key={ti} index={ti} total={tabs.length} list={tabList} noun="tab" title={<CardTitle sub={`${(t.items || []).length} stories`}>{t.label || `Tab ${ti + 1}`}</CardTitle>}>
          <StoriesTabBody tab={t} onChange={(patch) => tabList.patch(ti, patch)} />
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => tabList.add({ label: "New tab", items: [] })}>Add tab</Button>
      </Box>
    </Stack>
  );
}

function SolutionsEditor({ block, onChange }) {
  const items = block.items || [];
  const list = useList(items, (next) => onChange({ ...block, items: next }));
  const setItem = list.patch;

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
        <TextField
          size="small"
          type="number"
          label="Seconds per scroll"
          value={(block.interval || 3000) / 1000}
          onChange={(e) => onChange({ ...block, interval: Math.max(1.5, Number(e.target.value) || 3) * 1000 })}
          inputProps={{ min: 1.5, step: 0.5 }}
          sx={{ minWidth: 160 }}
        />
      </Stack>
      {items.map((it, i) => (
        <ItemCard key={i} index={i} total={items.length} list={list} noun="tile" title={<CardTitle sub={it.title}>Tile {i + 1}</CardTitle>}>
            <ImageField label="Photo (tall, e.g. 324×515)" value={it.image} onChange={(image) => setItem(i, { image })} />
            <ImageField label="Icon (shown on hover, 70×70)" value={it.icon} onChange={(icon) => setItem(i, { icon })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Title" value={it.title || ""} onChange={(e) => setItem(i, { title: e.target.value })} />
              <TextField size="small" fullWidth label="Link" value={it.href || ""} onChange={(e) => setItem(i, { href: e.target.value })} />
            </Stack>
            <TextField multiline minRows={2} fullWidth label="Description (shown on hover)" value={it.text || ""} onChange={(e) => setItem(i, { text: e.target.value })} />
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_SOLUTION })}>Add tile</Button>
      </Box>
    </Stack>
  );
}

function PeopleEditor({ block, onChange }) {
  const items = block.items || [];
  const list = useList(items, (next) => onChange({ ...block, items: next }));
  const setItem = list.patch;

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, first line (red)" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, second line (dark)" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
      </Stack>
      <TextField multiline minRows={2} fullWidth label="Text" value={block.text || ""} onChange={(e) => onChange({ ...block, text: e.target.value })} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Link text" value={block.linkLabel || ""} onChange={(e) => onChange({ ...block, linkLabel: e.target.value })} />
        <TextField size="small" fullWidth label="Link" value={block.linkHref || ""} onChange={(e) => onChange({ ...block, linkHref: e.target.value })} />
        <TextField
          size="small"
          type="number"
          label="Seconds per slide"
          value={(block.interval || 6000) / 1000}
          onChange={(e) => onChange({ ...block, interval: Math.max(2, Number(e.target.value) || 6) * 1000 })}
          inputProps={{ min: 2, step: 0.5 }}
          sx={{ minWidth: 160 }}
        />
      </Stack>
      {items.map((it, i) => (
        <ItemCard key={i} index={i} total={items.length} list={list} noun="person" title={<CardTitle sub={it.name}>Person {i + 1}</CardTitle>}>
            <ImageField label="Photo (600×500)" value={it.image} onChange={(image) => setItem(i, { image })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Name" value={it.name || ""} onChange={(e) => setItem(i, { name: e.target.value })} />
              <TextField size="small" fullWidth label="Department" value={it.role || ""} onChange={(e) => setItem(i, { role: e.target.value })} />
            </Stack>
            <TextField size="small" fullWidth label="Link" value={it.href || ""} onChange={(e) => setItem(i, { href: e.target.value })} />
            <TextField multiline minRows={2} fullWidth label="Quote (cut to 3 lines on the card)" value={it.quote || ""} onChange={(e) => setItem(i, { quote: e.target.value })} />
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_PERSON })}>Add person</Button>
      </Box>
    </Stack>
  );
}

function InvestorEditor({ block, onChange }) {
  const stats = block.stats || [];
  const list = useList(stats, (next) => onChange({ ...block, stats: next }));
  const setStat = list.patch;

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
      </Stack>
      <ImageField label="Photo (800×498)" value={block.image} onChange={(image) => onChange({ ...block, image })} />
      <TextField size="small" fullWidth label="Photo description (for screen readers)" value={block.imageAlt || ""} onChange={(e) => onChange({ ...block, imageAlt: e.target.value })} />
      {stats.map((s, i) => (
        <ItemCard key={i} index={i} total={stats.length} list={list} noun="figure" title={<CardTitle sub={s.label}>Figure {i + 1}</CardTitle>}>
            <TextField size="small" fullWidth label="Label (e.g. Consolidated Revenue)" value={s.label || ""} onChange={(e) => setStat(i, { label: e.target.value })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Value, red (e.g. ₹ 6,999)" value={s.value || ""} onChange={(e) => setStat(i, { value: e.target.value })} />
              <TextField size="small" fullWidth label="Unit, dark (e.g. Crores)" value={s.unit || ""} onChange={(e) => setStat(i, { unit: e.target.value })} />
            </Stack>
            <TextField size="small" fullWidth label="Small note (optional, e.g. YoY Growth 15%)" value={s.note || ""} onChange={(e) => setStat(i, { note: e.target.value })} />
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_STAT })}>Add figure</Button>
      </Box>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Link text" value={block.linkLabel || ""} onChange={(e) => onChange({ ...block, linkLabel: e.target.value })} />
        <TextField size="small" fullWidth label="Link" value={block.linkHref || ""} onChange={(e) => onChange({ ...block, linkHref: e.target.value })} />
      </Stack>
    </Stack>
  );
}

function ConnectEditor({ block, onChange }) {
  const items = block.items || [];
  const list = useList(items, (next) => onChange({ ...block, items: next }));
  const setItem = list.patch;

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
      </Stack>
      <ImageField label="Section background (optional)" value={block.background} onChange={(background) => onChange({ ...block, background })} />
      {items.map((it, i) => (
        <ItemCard key={i} index={i} total={items.length} list={list} noun="card" title={<CardTitle sub={(it.title || "").replace(/\n/g, " ")}>Card {i + 1}</CardTitle>}>
            <ImageField label="Icon (50×50)" value={it.icon} onChange={(icon) => setItem(i, { icon })} />
            <TextField multiline minRows={2} fullWidth label="Title" value={it.title || ""} onChange={(e) => setItem(i, { title: e.target.value })} helperText="Press Enter to start a new line." />
            <TextField size="small" fullWidth label="E-mail (shown as a link, optional)" value={it.email || ""} onChange={(e) => setItem(i, { email: e.target.value })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Button text (optional)" value={it.buttonLabel || ""} onChange={(e) => setItem(i, { buttonLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Button link" value={it.buttonHref || ""} onChange={(e) => setItem(i, { buttonHref: e.target.value })} />
            </Stack>
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_CONTACT })}>Add card</Button>
      </Box>
    </Stack>
  );
}

function LogoCardsEditor({ block, onChange }) {
  const items = block.items || [];
  const list = useList(items, (next) => onChange({ ...block, items: next }));
  const setItem = list.patch;

  return (
    <Stack spacing={2}>
      <ImageField label="Card background (optional)" value={block.background} onChange={(background) => onChange({ ...block, background })} />
      {items.map((it, i) => (
        <ItemCard key={i} index={i} total={items.length} list={list} noun="card" title={<CardTitle sub={it.logoAlt}>Card {i + 1}</CardTitle>}>
            <ImageField label="Logo" value={it.logo} onChange={(logo) => setItem(i, { logo })} />
            <TextField size="small" fullWidth label="Logo name (for screen readers)" value={it.logoAlt || ""} onChange={(e) => setItem(i, { logoAlt: e.target.value })} />
            <TextField multiline minRows={3} fullWidth label="Text" value={it.text || ""} onChange={(e) => setItem(i, { text: e.target.value })} helperText="Wrap words in **double asterisks** to make them bold." />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Link text" value={it.linkLabel || ""} onChange={(e) => setItem(i, { linkLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Link" value={it.linkHref || ""} onChange={(e) => setItem(i, { linkHref: e.target.value })} helperText="Leave empty to hide the link" />
            </Stack>
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_LOGO_CARD })}>Add card</Button>
      </Box>
    </Stack>
  );
}

function InsightsTabBody({ tab, onChange }) {
  const f = tab.featured || {};
  const items = tab.items || [];
  const list = useList(items, (next) => onChange({ items: next }));
  const setFeatured = (patch) => onChange({ featured: { ...f, ...patch } });

  return (
    <>
      <TextField size="small" fullWidth label="Tab name" value={tab.label || ""} onChange={(e) => onChange({ label: e.target.value })} />

      <Typography variant="body2" color="text.secondary">Featured item (large, on the left)</Typography>
      <ImageField label="Featured image (650×321)" value={f.image} onChange={(image) => setFeatured({ image })} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Featured title" value={f.title || ""} onChange={(e) => setFeatured({ title: e.target.value })} />
        <TextField size="small" fullWidth label="Featured link" value={f.href || ""} onChange={(e) => setFeatured({ href: e.target.value })} />
      </Stack>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Button text (e.g. View More)" value={tab.moreLabel || ""} onChange={(e) => onChange({ moreLabel: e.target.value })} />
        <TextField size="small" fullWidth label="Button link" value={tab.moreHref || ""} onChange={(e) => onChange({ moreHref: e.target.value })} helperText="Leave empty to hide the button" />
      </Stack>

      <Typography variant="body2" color="text.secondary">List (scrolls, on the right)</Typography>
      {items.map((it, i) => (
        <ItemCard key={i} index={i} total={items.length} list={list} noun="item" tone="background.paper" title={<CardTitle sub={it.title}>Item {i + 1}</CardTitle>}>
          <ImageField label="Thumbnail (650×321)" value={it.image} onChange={(image) => list.patch(i, { image })} />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" fullWidth label="Title" value={it.title || ""} onChange={(e) => list.patch(i, { title: e.target.value })} />
            <TextField size="small" fullWidth label="Link" value={it.href || ""} onChange={(e) => list.patch(i, { href: e.target.value })} />
          </Stack>
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ ...EMPTY_INSIGHT })}>Add list item</Button>
      </Box>
    </>
  );
}

function InsightsEditor({ block, onChange }) {
  const tabs = block.tabs || [];
  const tabList = useList(tabs, (next) => onChange({ ...block, tabs: next }));

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
      </Stack>

      {tabs.map((t, ti) => (
        <ItemCard key={ti} index={ti} total={tabs.length} list={tabList} noun="tab" title={<CardTitle sub={`${(t.items || []).length} in list`}>{t.label || `Tab ${ti + 1}`}</CardTitle>}>
          <InsightsTabBody tab={t} onChange={(patch) => tabList.patch(ti, patch)} />
        </ItemCard>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => tabList.add(structuredClone(EMPTY_INSIGHT_TAB))}>Add tab</Button>
      </Box>
    </Stack>
  );
}

// One line describing a block, shown while its card is closed.
function blockSummary(b) {
  const count = (arr, one, many = `${one}s`) => {
    const n = (arr || []).length;
    return `${n} ${n === 1 ? one : many}`;
  };
  const title = [b.headingAccent, b.heading].filter(Boolean).join(" ");
  const withTitle = (extra) => [title, extra].filter(Boolean).join(" · ");
  switch (b.type) {
    case "heading":
    case "paragraph":
      return b.text || "";
    case "feature":
      return (b.text || "").replace(/\*\*/g, "");
    case "image":
      return b.src || "";
    case "documents":
      return count(b.items, "document");
    case "cards":
    case "logoCards":
      return count(b.items, "card");
    case "carousel":
      return count(b.slides, "slide");
    case "stories":
      return `${count(b.tabs, "tab")} · ${count((b.tabs || []).flatMap((t) => t.items || []), "story", "stories")}`;
    case "solutions":
      return withTitle(count(b.items, "tile"));
    case "insights":
      return withTitle(count(b.tabs, "tab"));
    case "people":
      return withTitle(count(b.items, "person", "people"));
    case "investor":
      return withTitle(count(b.stats, "figure"));
    case "connect":
      return withTitle(count(b.items, "card"));
    default:
      return title;
  }
}

function BlockEditor({ block, index, total, list, onChange }) {
  return (
    <ItemCard
      index={index}
      total={total}
      list={list}
      noun="block"
      tone="background.paper"
      title={
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 16, textAlign: "right" }}>{index + 1}</Typography>
          <Chip size="small" label={block.type} sx={{ flexShrink: 0 }} />
          <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>{blockSummary(block)}</Typography>
        </Stack>
      }
    >
        <TextField
          select
          size="small"
          label="Block type"
          value={block.type}
          onChange={(e) => onChange({ type: e.target.value, ...BLOCK_DEFAULTS[e.target.value] })}
          sx={{ minWidth: 180, alignSelf: "flex-start" }}
        >
          {BLOCK_TYPES.map((t) => (
            <MenuItem key={t} value={t}>{t}</MenuItem>
          ))}
        </TextField>

        {block.type === "heading" && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" fullWidth label="Heading text" value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} />
            <TextField select size="small" label="Size" value={block.level} onChange={(e) => onChange({ ...block, level: Number(e.target.value) })} sx={{ minWidth: 140 }}>
              <MenuItem value={2}>Large</MenuItem>
              <MenuItem value={3}>Medium</MenuItem>
            </TextField>
            <TextField select size="small" label="Align" value={block.align} onChange={(e) => onChange({ ...block, align: e.target.value })} sx={{ minWidth: 140 }}>
              <MenuItem value="left">Left</MenuItem>
              <MenuItem value="center">Center</MenuItem>
            </TextField>
          </Stack>
        )}

        {block.type === "paragraph" && (
          <TextField multiline minRows={3} fullWidth label="Paragraph" value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} />
        )}

        {block.type === "image" && (
          <>
            <ImageField label="Image" value={block.src} onChange={(src) => onChange({ ...block, src })} />
            <TextField size="small" type="number" label="Height (px)" value={block.height} onChange={(e) => onChange({ ...block, height: Number(e.target.value) })} sx={{ maxWidth: 180 }} />
          </>
        )}

        {block.type === "documents" && (
          <ListEditor
            items={block.items}
            onChange={(items) => onChange({ ...block, items })}
            fields={[{ key: "title", label: "Document name" }, { key: "href", label: "Link (optional)" }]}
            addLabel="document"
          />
        )}

        {block.type === "cards" && (
          <ListEditor
            items={block.items}
            onChange={(items) => onChange({ ...block, items })}
            fields={[{ key: "title", label: "Card title" }, { key: "text", label: "Card text" }]}
            addLabel="card"
          />
        )}

        {block.type === "carousel" && <SlidesEditor block={block} onChange={onChange} />}

        {block.type === "stories" && <StoriesEditor block={block} onChange={onChange} />}

        {block.type === "solutions" && <SolutionsEditor block={block} onChange={onChange} />}

        {block.type === "intro" && (
          <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
              <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
            </Stack>
            <TextField multiline minRows={3} fullWidth label="Text (right of the divider)" value={block.text || ""} onChange={(e) => onChange({ ...block, text: e.target.value })} helperText="Wrap words in **double asterisks** to make them bold." />
          </>
        )}

        {block.type === "logoCards" && <LogoCardsEditor block={block} onChange={onChange} />}

        {block.type === "insights" && <InsightsEditor block={block} onChange={onChange} />}

        {block.type === "people" && <PeopleEditor block={block} onChange={onChange} />}

        {block.type === "investor" && <InvestorEditor block={block} onChange={onChange} />}

        {block.type === "join" && (
          <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
              <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
            </Stack>
            <TextField multiline minRows={2} fullWidth label="Text" value={block.text || ""} onChange={(e) => onChange({ ...block, text: e.target.value })} />
            <ImageField label="Photo (1000×560)" value={block.image} onChange={(image) => onChange({ ...block, image })} />
            <TextField size="small" fullWidth label="Photo description (for screen readers)" value={block.imageAlt || ""} onChange={(e) => onChange({ ...block, imageAlt: e.target.value })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Link text" value={block.linkLabel || ""} onChange={(e) => onChange({ ...block, linkLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Link" value={block.linkHref || ""} onChange={(e) => onChange({ ...block, linkHref: e.target.value })} />
            </Stack>
          </>
        )}

        {block.type === "connect" && <ConnectEditor block={block} onChange={onChange} />}

        {block.type === "feature" && (
          <>
            <ImageField label="Image" value={block.image} onChange={(image) => onChange({ ...block, image })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Image description (for screen readers)" value={block.imageAlt || ""} onChange={(e) => onChange({ ...block, imageAlt: e.target.value })} />
              <TextField size="small" type="number" label="Image width (px)" value={block.imageWidth || 120} onChange={(e) => onChange({ ...block, imageWidth: Number(e.target.value) })} sx={{ minWidth: 150 }} />
              <TextField select size="small" label="Image side" value={block.imageSide || "left"} onChange={(e) => onChange({ ...block, imageSide: e.target.value })} sx={{ minWidth: 140 }}>
                <MenuItem value="left">Left</MenuItem>
                <MenuItem value="right">Right</MenuItem>
              </TextField>
            </Stack>
            <TextField multiline minRows={4} fullWidth label="Text" value={block.text || ""} onChange={(e) => onChange({ ...block, text: e.target.value })} helperText="Wrap words in **double asterisks** to make them bold." />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Link text" value={block.linkLabel || ""} onChange={(e) => onChange({ ...block, linkLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Link" value={block.linkHref || ""} onChange={(e) => onChange({ ...block, linkHref: e.target.value })} helperText="Leave empty to hide the link" />
            </Stack>
          </>
        )}
    </ItemCard>
  );
}

function PagesTab({ data, setData }) {
  const [sel, setSel] = useState(0);
  const pages = data.pages;
  const page = pages[sel];

  function setPage(patch) {
    const next = [...pages];
    next[sel] = { ...page, ...patch };
    setData({ ...data, pages: next });
  }
  function setBlocks(blocks) {
    setPage({ blocks });
  }
  const blockList = useList(page?.blocks || [], setBlocks);
  function selectPage(i) {
    setSel(i);
    blockList.closeAll();
  }
  function addPage() {
    const n = pages.length + 1;
    const next = [...pages, { slug: `new-page-${n}`, title: "New page", banner: { image: "", title: "New page", crumbs: [] }, blocks: [] }];
    setData({ ...data, pages: next });
    selectPage(next.length - 1);
  }
  function deletePage() {
    if (!confirm(`Delete page "${page.title}"? Its URL will return 404.`)) return;
    setData({ ...data, pages: pages.filter((_, i) => i !== sel) });
    selectPage(0);
  }

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "280px 1fr" }, gap: 3, alignItems: "start" }}>
      <Card>
        <CardHeader
          title="All pages"
          titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }}
          action={<Button size="small" startIcon={<AddIcon />} onClick={addPage}>Add new</Button>}
        />
        <Divider />
        <List dense disablePadding>
          {pages.map((p, i) => (
            <ListItemButton key={p.slug} selected={i === sel} onClick={() => selectPage(i)}>
              <ListItemText primary={p.title} secondary={`/${p.slug}`} />
            </ListItemButton>
          ))}
        </List>
      </Card>

      {page && (
        <Card>
          <CardHeader
            title={page.title}
            titleTypographyProps={{ variant: "h6" }}
            action={
              <Button size="small" endIcon={<OpenInNewIcon />} href={`/${page.slug}`} target="_blank" rel="noreferrer">
                Open page
              </Button>
            }
          />
          <Divider />
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Page name" value={page.title} onChange={(e) => setPage({ title: e.target.value })} />
              <TextField
                size="small"
                fullWidth
                label="URL (route)"
                value={page.slug}
                onChange={(e) => setPage({ slug: slugify(e.target.value) })}
                InputProps={{ startAdornment: <InputAdornment position="start">/</InputAdornment> }}
              />
            </Stack>

            <Box>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Banner</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Leave the banner image and title empty to hide the banner (e.g. on a page that starts with a carousel).
              </Typography>
              <Stack spacing={2}>
                <ImageField label="Banner image" value={page.banner.image} onChange={(image) => setPage({ banner: { ...page.banner, image } })} />
                <TextField size="small" label="Banner title" value={page.banner.title} onChange={(e) => setPage({ banner: { ...page.banner, title: e.target.value } })} />
                <Typography variant="body2" color="text.secondary">Breadcrumb</Typography>
                <ListEditor
                  items={page.banner.crumbs || []}
                  onChange={(crumbs) => setPage({ banner: { ...page.banner, crumbs } })}
                  fields={[{ key: "label", label: "Label" }, { key: "href", label: "Link (empty for last item)" }]}
                  addLabel="crumb"
                />
              </Stack>
            </Box>

            <Divider />

            <Box>
              <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                <Typography variant="subtitle1" fontWeight={600} sx={{ flexGrow: 1 }}>Content blocks</Typography>
                {blockList.openCount > 0 && <Button size="small" onClick={blockList.closeAll}>Collapse all</Button>}
                <Chip size="small" label={`${page.blocks.length} blocks`} />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: -1, mb: 2 }}>Click a block to open and edit it.</Typography>
              <Stack spacing={1}>
                {page.blocks.map((b, i) => (
                  <BlockEditor
                    key={i}
                    block={b}
                    index={i}
                    total={page.blocks.length}
                    list={blockList}
                    onChange={(nb) => setBlocks(page.blocks.map((x, j) => (j === i ? nb : x)))}
                  />
                ))}
                <Box sx={{ pt: 1 }}>
                  <Button variant="outlined" startIcon={<AddIcon />} onClick={() => blockList.add({ type: "paragraph", ...BLOCK_DEFAULTS.paragraph })}>
                    Add block
                  </Button>
                </Box>
              </Stack>
            </Box>

            <Divider />
            <Box>
              <Button color="error" variant="outlined" onClick={deletePage}>Delete page</Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}

// Header menu: top items, their dropdown items, and a second level that opens to the right.
function NavItemsEditor({ items, onChange, depth = 0 }) {
  const list = useList(items, onChange);
  const noun = ["menu item", "dropdown item", "second-level item"][depth];
  return (
    <Stack spacing={1}>
      {items.map((it, i) => {
        const kids = it.children || [];
        return (
          <ItemCard
            key={i}
            index={i}
            total={items.length}
            list={list}
            noun={noun}
            tone={depth % 2 ? "background.paper" : "grey.50"}
            title={<CardTitle sub={kids.length ? `${kids.length} in dropdown` : it.href}>{it.label || "Untitled"}</CardTitle>}
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Label" value={it.label || ""} onChange={(e) => list.patch(i, { label: e.target.value })} />
              <TextField
                size="small"
                fullWidth
                label="Link"
                value={it.href || ""}
                onChange={(e) => list.patch(i, { href: e.target.value })}
                helperText={depth < 2 ? "Leave empty if it only opens its dropdown" : undefined}
              />
            </Stack>
            {depth < 2 && (
              <>
                <Typography variant="body2" color="text.secondary">
                  {depth === 0 ? "Dropdown items" : "Second-level items (open to the right)"}
                </Typography>
                <NavItemsEditor items={kids} onChange={(children) => list.patch(i, { children })} depth={depth + 1} />
              </>
            )}
          </ItemCard>
        );
      })}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add({ label: "", href: "" })}>Add {noun}</Button>
      </Box>
    </Stack>
  );
}

function SiteTab({ data, setData }) {
  const f = data.footer;
  const setFooter = (patch) => setData({ ...data, footer: { ...f, ...patch } });
  return (
    <Stack spacing={3}>
      <Card>
        <CardHeader title="Logos" titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }} />
        <Divider />
        <CardContent>
          <Stack spacing={3}>
            <ImageField label="Logo at top of page" value={data.site.logoTop} onChange={(logoTop) => setData({ ...data, site: { ...data.site, logoTop } })} />
            <ImageField label="Logo after scrolling" value={data.site.logoScrolled} onChange={(logoScrolled) => setData({ ...data, site: { ...data.site, logoScrolled } })} />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Header menu" titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }} />
        <Divider />
        <CardContent>
          <NavItemsEditor items={data.nav} onChange={(nav) => setData({ ...data, nav })} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Footer" titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }} />
        <Divider />
        <CardContent>
          <Stack spacing={3}>
            <ImageField label="Footer logo" value={f.logo} onChange={(logo) => setFooter({ logo })} />
            <TextField multiline minRows={2} label="Address" value={f.address} onChange={(e) => setFooter({ address: e.target.value })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Company name" value={f.company} onChange={(e) => setFooter({ company: e.target.value })} />
              <TextField size="small" fullWidth label="Copyright" value={f.copyright} onChange={(e) => setFooter({ copyright: e.target.value })} />
              <TextField size="small" fullWidth label="CIN" value={f.cin} onChange={(e) => setFooter({ cin: e.target.value })} />
            </Stack>

            <Typography variant="subtitle2" fontWeight={600}>Link columns</Typography>
            {f.columns.map((col, ci) => (
              <Card key={ci} variant="outlined">
                <CardContent>
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TextField size="small" fullWidth label="Column title" value={col.title} onChange={(e) => {
                        const cols = [...f.columns]; cols[ci] = { ...col, title: e.target.value }; setFooter({ columns: cols });
                      }} />
                      <Button color="error" onClick={() => setFooter({ columns: f.columns.filter((_, j) => j !== ci) })}>Remove column</Button>
                    </Stack>
                    <ListEditor
                      items={col.links}
                      onChange={(links) => {
                        const cols = [...f.columns]; cols[ci] = { ...col, links }; setFooter({ columns: cols });
                      }}
                      fields={[{ key: "label", label: "Label" }, { key: "href", label: "Link" }]}
                      addLabel="link"
                    />
                  </Stack>
                </CardContent>
              </Card>
            ))}
            <Box>
              <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setFooter({ columns: [...f.columns, { title: "New column", links: [] }] })}>Add column</Button>
            </Box>

            <Typography variant="subtitle2" fontWeight={600}>Policy links</Typography>
            <ListEditor items={f.policyLinks} onChange={(policyLinks) => setFooter({ policyLinks })} fields={[{ key: "label", label: "Label" }, { key: "href", label: "Link" }]} addLabel="policy link" />

            <Typography variant="subtitle2" fontWeight={600}>Social links</Typography>
            <ListEditor items={f.social} onChange={(social) => setFooter({ social })} fields={[{ key: "label", label: "X / Facebook / LinkedIn / Instagram" }, { key: "href", label: "Link" }]} addLabel="social link" />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

function ImagesTab() {
  const [last, setLast] = useState("");
  return (
    <Card>
      <CardHeader title="Upload an image" titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }} />
      <Divider />
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">Upload an image to get a path you can paste into any image field.</Typography>
          <ImageField label="Image" value={last} onChange={setLast} />
          {last && <Typography variant="body2">Path: <code>{last}</code></Typography>}
        </Stack>
      </CardContent>
    </Card>
  );
}

function DashboardTab({ data, setTab }) {
  const linkCount = data.footer.columns.reduce((n, c) => n + c.links.length, 0);
  const stats = [
    { label: "Pages", value: data.pages.length, tab: "pages" },
    { label: "Header menu items", value: data.nav.length, tab: "site" },
    { label: "Footer columns", value: data.footer.columns.length, tab: "site" },
    { label: "Footer links", value: linkCount + data.footer.policyLinks.length + data.footer.social.length, tab: "site" },
  ];
  return (
    <Stack spacing={3}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2 }}>
        {stats.map((s) => (
          <Card key={s.label}>
            <CardActionArea onClick={() => setTab(s.tab)} sx={{ p: 2.5 }}>
              <Typography variant="h3" color="primary" fontWeight={400}>{s.value}</Typography>
              <Typography variant="body2" color="text.secondary">{s.label}</Typography>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
        <Card>
          <CardHeader title="Pages" titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }} />
          <Divider />
          <List dense>
            {data.pages.map((p) => (
              <ListItemButton key={p.slug} component="a" href={`/${p.slug}`} target="_blank">
                <ListItemText primary={p.title} secondary={`/${p.slug}`} />
                <OpenInNewIcon fontSize="small" color="action" />
              </ListItemButton>
            ))}
          </List>
          <Divider />
          <CardContent>
            <Button onClick={() => setTab("pages")}>Manage pages</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Quick links" titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }} />
          <Divider />
          <CardContent>
            <Stack spacing={1} alignItems="flex-start">
              <Link href="/" target="_blank" rel="noreferrer">Visit the site</Link>
              <Link component="button" onClick={() => setTab("site")}>Edit header & footer</Link>
              <Link component="button" onClick={() => setTab("images")}>Upload media</Link>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Stack>
  );
}

// Small square logo mark, used when the full logo does not fit.
function BrandMark({ size = 36 }) {
  return (
    <Box sx={{ width: size, height: size, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: 1.5, bgcolor: "#fff" }}>
      <Box component="img" src="/mahindra-favicon.png" alt="" sx={{ width: Math.round(size * 0.62), height: "auto", display: "block" }} />
    </Box>
  );
}

const NAV_ITEM_SX = {
  minHeight: 44,
  mb: 0.5,
  px: 1.5,
  borderRadius: 1.5,
  color: "rgba(240,240,241,0.82)",
  "&:hover": { bgcolor: "rgba(255,255,255,0.08)", color: "#fff" },
  "&.Mui-selected": { bgcolor: "primary.main", color: "#fff" },
  "&.Mui-selected:hover": { bgcolor: "#135e96" },
  "&.Mui-focusVisible": { outline: "2px solid #72aee6", outlineOffset: -2 },
};

function NavGroupLabel({ collapsed, children }) {
  // Keeps its height when collapsed so the icons do not jump up and down.
  return (
    <Typography
      variant="overline"
      component="div"
      aria-hidden={collapsed || undefined}
      sx={{ height: 28, px: 1.5, lineHeight: "28px", color: "rgba(240,240,241,0.45)", letterSpacing: "0.08em", opacity: collapsed ? 0 : 1, transition: "opacity .2s" }}
    >
      {children}
    </Typography>
  );
}

function NavItem({ collapsed, icon, label, ...props }) {
  return (
    <Tooltip title={collapsed ? label : ""} placement="right" arrow disableInteractive>
      <ListItemButton {...props} aria-label={collapsed ? label : undefined} sx={{ ...NAV_ITEM_SX, justifyContent: collapsed ? "center" : "flex-start" }}>
        <ListItemIcon sx={{ minWidth: 0, mr: collapsed ? 0 : 1.75, color: "inherit", justifyContent: "center" }}>{icon}</ListItemIcon>
        {!collapsed && <ListItemText primary={label} primaryTypographyProps={{ noWrap: true, fontSize: "0.875rem" }} sx={{ m: 0 }} />}
      </ListItemButton>
    </Tooltip>
  );
}

function SideNav({ collapsed, tab, onSelect, onLogout }) {
  return (
    <Box component="nav" aria-label="Admin" sx={{ display: "flex", flexDirection: "column", height: "100%", overflowX: "hidden" }}>
      <Box
        sx={{
          height: 64,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "flex-start",
          px: collapsed ? 0 : 2.5,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {collapsed ? (
          <BrandMark size={36} />
        ) : (
          <Box component="img" src="/logo1.png" alt="Mahindra Logistics" sx={{ display: "block", height: 60, width: "auto", ml: "-6px" }} />
        )}
      </Box>

      <List disablePadding sx={{ px: 1.25, pt: 1.5 }}>
        <NavGroupLabel collapsed={collapsed}>Menu</NavGroupLabel>
        {MENU.map((m) => (
          <NavItem
            key={m.key}
            collapsed={collapsed}
            icon={m.icon}
            label={m.label}
            selected={tab === m.key}
            aria-current={tab === m.key ? "page" : undefined}
            onClick={() => onSelect(m.key)}
          />
        ))}
      </List>

      <List disablePadding sx={{ px: 1.25, pt: 1, pb: 1.5, mt: "auto", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <NavGroupLabel collapsed={collapsed}>Site</NavGroupLabel>
        <NavItem collapsed={collapsed} icon={<OpenInNewIcon />} label="Visit site" component="a" href="/" target="_blank" rel="noreferrer" />
        <NavItem collapsed={collapsed} icon={<LogoutIcon />} label="Log out" onClick={onLogout} />
      </List>
    </Box>
  );
}

export default function AdminPanel({ initial }) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [animate, setAnimate] = useState(false);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

  // Restore the last sidebar state before the first paint, then turn on the slide animation.
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem(NAV_KEY) === "1") setCollapsed(true);
    } catch {}
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(t);
  }, []);

  function toggleNav() {
    if (isMobile) {
      setNavOpen(true);
      return;
    }
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(NAV_KEY, next ? "1" : "0");
    } catch {}
  }

  function selectTab(key) {
    setTab(key);
    setNavOpen(false);
  }

  async function save() {
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    setToast(res.ok ? { severity: "success", msg: "Changes saved" } : { severity: "error", msg: json.error });
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    location.href = "/admin/login";
  }

  const title = MENU.find((m) => m.key === tab)?.label;
  const mini = !isMobile && collapsed;
  const navWidth = mini ? MINI_WIDTH : DRAWER_WIDTH;
  const slide = (t) =>
    animate
      ? t.transitions.create("width", {
          easing: t.transitions.easing.sharp,
          duration: mini ? t.transitions.duration.leavingScreen : t.transitions.duration.enteringScreen,
        })
      : "none";
  const paperSx = { boxSizing: "border-box", bgcolor: NAV_BG, color: "#f0f0f1", borderRight: 0, overflowX: "hidden" };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {isMobile ? (
        <Drawer
          id="admin-sidenav"
          variant="temporary"
          open={navOpen}
          onClose={() => setNavOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ "& .MuiDrawer-paper": { ...paperSx, width: DRAWER_WIDTH } }}
        >
          <SideNav collapsed={false} tab={tab} onSelect={selectTab} onLogout={logout} />
        </Drawer>
      ) : (
        <Drawer
          id="admin-sidenav"
          variant="permanent"
          sx={{
            width: navWidth,
            flexShrink: 0,
            whiteSpace: "nowrap",
            transition: slide,
            "& .MuiDrawer-paper": { ...paperSx, width: navWidth, transition: slide },
          }}
        >
          <SideNav collapsed={mini} tab={tab} onSelect={selectTab} onLogout={logout} />
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar position="sticky" elevation={0} color="inherit" sx={{ bgcolor: "#fff", borderBottom: "1px solid", borderColor: "divider" }}>
          <Toolbar sx={{ minHeight: { xs: 56, md: 64 }, gap: 1.5, px: { xs: 1.5, md: 2.5 } }}>
            <IconButton
              edge="start"
              onClick={toggleNav}
              aria-label={isMobile ? "Open menu" : collapsed ? "Expand menu" : "Collapse menu"}
              aria-controls="admin-sidenav"
              aria-expanded={isMobile ? navOpen : !collapsed}
            >
              {mini || isMobile ? <MenuIcon /> : <MenuOpenIcon />}
            </IconButton>
            {isMobile && <BrandMark size={32} />}
            <Typography variant="h6" component="h1" noWrap sx={{ fontWeight: 500, fontSize: "1.125rem", minWidth: 0 }}>{title}</Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Button variant="contained" onClick={save} startIcon={<SaveIcon />} sx={{ minWidth: 0, flexShrink: 0 }}>
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Save changes</Box>
              <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>Save</Box>
            </Button>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, minWidth: 0, bgcolor: "background.default" }}>
          {tab === "dashboard" && <DashboardTab data={data} setTab={setTab} />}
          {tab === "pages" && <PagesTab data={data} setData={setData} />}
          {tab === "site" && <SiteTab data={data} setData={setData} />}
          {tab === "images" && <ImagesTab />}
        </Box>
      </Box>

      <Snackbar open={Boolean(toast)} autoHideDuration={4000} onClose={() => setToast(null)} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        {toast ? <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>{toast.msg}</Alert> : <span />}
      </Snackbar>
    </Box>
  );
}
