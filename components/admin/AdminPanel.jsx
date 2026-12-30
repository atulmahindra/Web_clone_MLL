"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  Alert, AppBar, Box, Button, ButtonBase, Card, CardActionArea, CardContent, CardHeader, Chip, Divider, Drawer,
  FormControlLabel, IconButton, InputAdornment, Link, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Snackbar,
  Stack, Switch, TextField, Toolbar, Tooltip, Typography, MenuItem, useMediaQuery,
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
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import { apiEnabled, apiFetch, readToken } from "../../lib/api";

const DRAWER_WIDTH = 240;
const MINI_WIDTH = 68;
const NAV_BG = "#1d2327";
const NAV_KEY = "admin-nav-collapsed";
// The block type menu, in groups.
const BLOCK_GROUPS = [
  { label: "Inner page sections", types: ["textBlock", "stats", "serviceTabs", "iconCards", "iconGrid", "mediaRows", "cardSlider", "hoverCarousel", "cardGrid", "faq", "gallery", "profiles", "video", "contactForm", "ctaBanner"] },
  { label: "Detail pages", types: ["article", "docLibrary"] },
  { label: "Home page sections", types: ["carousel", "feature", "stories", "solutions", "intro", "logoCards", "insights", "people", "investor", "join", "connect"] },
  { label: "Basic", types: ["heading", "paragraph", "image", "documents", "cards"] },
];
// Plain-English names for the block types.
const BLOCK_LABELS = {
  heading: "Heading",
  paragraph: "Paragraph",
  image: "Image",
  documents: "Document list",
  cards: "Simple cards",
  carousel: "Hero carousel",
  feature: "Feature row",
  stories: "Stories with tabs",
  solutions: "Solutions tiles",
  intro: "Intro with divider",
  logoCards: "Logo cards",
  insights: "Insights tabs",
  people: "People quotes",
  investor: "Investor figures",
  join: "Join us",
  connect: "Contact cards",
  textBlock: "Heading & text",
  stats: "Figures band",
  serviceTabs: "Service tabs",
  iconCards: "Icon cards (Why choose…)",
  iconGrid: "Icon list",
  mediaRows: "Photo & text rows",
  cardSlider: "Card slider (Stories…)",
  hoverCarousel: "Photo cards, moving (Investor outlook)",
  cardGrid: "Card grid with filters",
  faq: "FAQs",
  gallery: "Pictures",
  profiles: "People (portraits)",
  video: "Video",
  contactForm: "Connect With Us form",
  ctaBanner: "Photo band with button",
  article: "Article (story, blog, profile)",
  docLibrary: "Document library (investor & media)",
};
const BLOCK_DEFAULTS = {
  textBlock: { accent: "", heading: "", align: "center", lined: false, stacked: false, text: "", buttonLabel: "", buttonHref: "" },
  stats: { background: "", items: [] },
  serviceTabs: { accent: "Our", heading: "Services", lined: true, active: 0, tabs: [] },
  iconCards: { accent: "", heading: "", lined: true, intro: "", columns: 2, background: "", items: [] },
  iconGrid: { accent: "", heading: "", lined: true, title: "", intro: "", columns: 3, background: "", items: [] },
  mediaRows: { accent: "", heading: "", lined: true, background: "", items: [] },
  cardSlider: { accent: "Stories of", heading: "Igniting Success", lined: false, background: "", linkLabel: "Read More", items: [] },
  hoverCarousel: { accent: "", heading: "", lined: true, linkLabel: "Read More", items: [] },
  cardGrid: { accent: "", heading: "", columns: 3, pageSize: 0, linkLabel: "Read More", items: [] },
  faq: { accent: "", heading: "FAQs", lined: true, items: [] },
  gallery: { accent: "", heading: "", lined: true, title: "", columns: 1, items: [] },
  profiles: { accent: "", heading: "", columns: 3, items: [] },
  video: { accent: "", heading: "", lined: true, src: "", title: "" },
  contactForm: { accent: "Connect", heading: "With Us", image: "", formUrl: "" },
  ctaBanner: { accent: "", heading: "", lined: true, background: "", title: "", text: "", buttonLabel: "", buttonHref: "" },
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
  article: { variant: "story", backLabel: "< Back", backHref: "", image: "", imageAlt: "", title: "", subtitle: "", heading: "", text: "" },
  docLibrary: { sections: [], menu: [], heading: "", groups: [], text: "", emptyText: "" },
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

// Upload limits, as the API and the site's own upload route apply them: PDFs (annual reports run to
// tens of MB) get more room than images.
const IMAGE_MAX_MB = 4;
const PDF_MAX_MB = 50;
const isPdf = (s) => /\.pdf(?:$|[?#])/i.test(s || "");

async function uploadFile(file) {
  const pdf = file.type === "application/pdf";
  const maxMb = pdf ? PDF_MAX_MB : IMAGE_MAX_MB;
  // Checked here too, for a clear message before a long upload (and Vercel answers an oversized body
  // with a plain-text error, not our JSON one).
  if (file.size > maxMb * 1024 * 1024) throw new Error(`File is larger than ${maxMb} MB`);
  const fd = new FormData();
  fd.append("file", file);
  // With MLL_WEB_API the file goes straight to it and comes back as { src } with the API's full URL.
  const res = apiEnabled()
    ? await apiFetch("/admin/uploads", { method: "POST", token: readToken(), body: fd, timeout: pdf ? 300000 : 60000 })
    : await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Upload failed (${res.status})`);
  return json.src;
}

// Picks and uploads one PDF; onDone(src, file) gets the uploaded file's link.
function usePdfUpload(onDone) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function pick(e) {
    const f = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still triggers a change
    if (!f) return;
    if (f.type !== "application/pdf") {
      setErr("Choose a PDF file");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      onDone(await uploadFile(f), f);
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, err, pick };
}

// A link that can also point to a PDF uploaded right here: "Upload PDF", or "Replace PDF" once the
// link is a PDF (the new file gets a new link; the page uses it after Save changes). `compact` puts
// the buttons inside the field, for narrow spots.
function FileLinkField({ label, value, onChange, help, compact = false }) {
  const up = usePdfUpload((src) => onChange(src));
  const action = up.busy ? "Uploading…" : isPdf(value) ? "Replace PDF" : "Upload PDF";
  const picker = <input type="file" accept="application/pdf" hidden onChange={up.pick} />;
  const open = value ? (
    <Tooltip title="Open link">
      <IconButton size="small" href={value} target="_blank" rel="noreferrer" aria-label="Open link">
        <OpenInNewIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  ) : null;

  if (compact) {
    return (
      <TextField
        label={label}
        size="small"
        fullWidth
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        error={Boolean(up.err)}
        helperText={up.err || help}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              {open}
              {/* describeChild: the button carries the label; the wrapper span (kept so the tooltip
                  still works while the button is disabled) must not get a second one. */}
              <Tooltip title={action} describeChild>
                <span>
                  <IconButton size="small" edge="end" component="label" disabled={up.busy} aria-label={action}>
                    <FileUploadIcon fontSize="small" />
                    {picker}
                  </IconButton>
                </span>
              </Tooltip>
            </InputAdornment>
          ),
        }}
      />
    );
  }
  return (
    <Stack spacing={1}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "flex-start" }}>
        <TextField
          label={label}
          size="small"
          fullWidth
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/page, https://… or upload a PDF"
          helperText={help}
          InputProps={open ? { endAdornment: <InputAdornment position="end">{open}</InputAdornment> } : undefined}
        />
        <Button variant="outlined" component="label" startIcon={<FileUploadIcon />} disabled={up.busy} sx={{ whiteSpace: "nowrap", minWidth: 150, height: 40 }}>
          {action}
          {picker}
        </Button>
      </Stack>
      {up.err && <Alert severity="error">{up.err}</Alert>}
    </Stack>
  );
}

// Rich text with "Insert PDF link": uploads a PDF and puts [name](link) where the cursor was (or at the end).
function RichTextField({ label, value, onChange, rows, help }) {
  const cursor = useRef(null);
  const up = usePdfUpload((src, file) => {
    const text = value || "";
    const name = file.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim() || "Download PDF";
    const link = `[${name}](${src})`;
    const at = cursor.current ?? text.length;
    const before = text.slice(0, at);
    const sep = cursor.current == null && before && !before.endsWith("\n") ? "\n\n" : "";
    onChange(before + sep + link + text.slice(at));
  });
  return (
    <Stack spacing={0.5}>
      <TextField
        multiline
        minRows={rows || 3}
        fullWidth
        label={label}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        onSelect={(e) => (cursor.current = e.target.selectionStart)}
        helperText={help}
      />
      <Box>
        <Button size="small" component="label" startIcon={<FileUploadIcon />} disabled={up.busy}>
          {up.busy ? "Uploading…" : "Insert PDF link"}
          <input type="file" accept="application/pdf" hidden onChange={up.pick} />
        </Button>
      </Box>
      {up.err && <Alert severity="error">{up.err}</Alert>}
    </Stack>
  );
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
          {fields.map((f) => {
            const set = (v) => {
              const next = [...items];
              next[i] = { ...it, [f.key]: v };
              onChange(next);
            };
            return f.type === "file" ? (
              <FileLinkField key={f.key} compact label={f.label} value={it[f.key]} onChange={set} />
            ) : (
              <TextField key={f.key} size="small" fullWidth label={f.label} value={it[f.key] || ""} onChange={(e) => set(e.target.value)} />
            );
          })}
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

// ---- Inner-page blocks: each one is described as a list of fields, and one editor draws them all. ----
const RICH_HELP = "Blank line = new paragraph · start a line with “- ” for a bullet or “### ” for a small heading · **bold** · [link text](/page)";
const HEADING_SIZES = [
  { value: "md", label: "Normal (20px)" },
  { value: "sm", label: "Smaller (18px)" },
  { value: "xs", label: "Small (16px, page intros)" },
  { value: "xxs", label: "Smallest (14px, sub-headings)" },
];
const ACCENT_COLOURS = [
  { value: "", label: "Red (usual)" },
  { value: "#137000", label: "Green (sustainability pages)" },
  { value: "#0ba0dc", label: "Blue (mobility pages)" },
];
const headFields = (linedDefault) => [
  { key: "accent", label: "Heading, red part", half: true },
  { key: "heading", label: "Heading, dark part", half: true, help: "Leave one part empty for an all-red or all-dark heading." },
  { key: "lined", label: "Grey lines either side of the heading", type: "bool", default: linedDefault },
  { key: "accentLast", label: "Put the red part after the dark part", type: "bool" },
  { key: "size", label: "Heading size", type: "select", default: "md", options: HEADING_SIZES, half: true },
  { key: "accentColor", label: "Colour of the red part", type: "select", default: "", options: ACCENT_COLOURS, half: true },
];
const spacingFields = [
  { key: "padTop", label: "Space above, px (optional)", type: "number", half: true },
  { key: "padBottom", label: "Space below, px (optional)", type: "number", half: true },
];
const columnsField = (max, def) => ({
  key: "columns",
  label: "Columns on desktop",
  type: "select",
  default: def,
  half: true,
  options: [...(def === "" ? [{ value: "", label: "Automatic" }] : []), ...Array.from({ length: max }, (_, i) => ({ value: i + 1, label: String(i + 1) }))],
});
const bgField = { key: "background", label: "Section background image (optional)", type: "image" };
const BLOCK_SCHEMAS = {
  textBlock: [
    ...headFields(false),
    { key: "stacked", label: "Put the dark part of the heading on its own line", type: "bool" },
    { key: "align", label: "Heading alignment", type: "select", default: "center", options: [{ value: "center", label: "Centre" }, { value: "left", label: "Left" }], half: true },
    { key: "gap", label: "Space under the heading, px", type: "number", half: true, help: "Leave empty for 20." },
    { key: "anchor", label: "Anchor (for /page#anchor links, optional)" },
    { key: "text", label: "Text", type: "rich", rows: 5 },
    { key: "buttonLabel", label: "Button text (optional)", half: true },
    { key: "buttonHref", label: "Button link", type: "file", half: true },
    bgField,
  ],
  stats: [
    ...headFields(false),
    { key: "valueColor", label: "Colour of the figures", type: "select", default: "", options: ACCENT_COLOURS },
    bgField,
    { key: "items", label: "Figures", type: "list", noun: "figure", summary: (it) => [it.value, it.label].filter(Boolean).join(" "), fields: [
      { key: "value", label: "Figure (e.g. 1,200+ or ₹6999 Crores)", half: true },
      { key: "label", label: "Label under it", half: true },
    ] },
  ],
  serviceTabs: [
    ...headFields(true),
    { key: "active", label: "Tab that is open first", type: "select", default: 0, options: (b) => (b.tabs || []).map((t, i) => ({ value: i, label: t.label || `Tab ${i + 1}` })), help: "Visitors can also open a tab with /page#tab-name." },
    { key: "tabs", label: "Tabs", type: "list", noun: "tab", fields: [
      { key: "label", label: "Tab name", half: true },
      { key: "href", label: "Link instead of content (optional)", half: true, help: "Fill this and leave the rest empty to make the tab open another page." },
      { key: "image", label: "Wide picture (1200×341)", type: "image" },
      { key: "imageAlt", label: "Picture description (for screen readers)" },
      { key: "heading", label: "Card heading" },
      { key: "text", label: "Card text", type: "rich", rows: 5 },
      { key: "featuresTitle", label: "Features title (e.g. Key Features)" },
      { key: "features", label: "Features", type: "list", noun: "feature", fields: [
        { key: "icon", label: "Icon", type: "image" },
        { key: "label", label: "Label" },
      ] },
      { key: "galleryTitle", label: "Logos title (e.g. Our Clients)" },
      { key: "gallery", label: "Logos", type: "list", noun: "logo", fields: [
        { key: "image", label: "Logo", type: "image" },
        { key: "alt", label: "Logo name (for screen readers)" },
      ] },
    ] },
  ],
  iconCards: [
    ...headFields(true),
    { key: "intro", label: "Intro text (optional)", type: "rich", rows: 2 },
    columnsField(4, 2),
    bgField,
    { key: "items", label: "Cards", type: "list", noun: "card", fields: [
      { key: "icon", label: "Icon", type: "image" },
      { key: "title", label: "Title" },
      { key: "text", label: "Text (bullets show as red ticks)", type: "rich" },
      { key: "linkLabel", label: "Link text (optional)", half: true },
      { key: "linkHref", label: "Link", half: true },
    ] },
  ],
  iconGrid: [
    ...headFields(true),
    { key: "title", label: "Small red title on the left (optional)" },
    { key: "intro", label: "Intro text (optional)", type: "rich", rows: 2 },
    columnsField(6, 3),
    bgField,
    ...spacingFields,
    { key: "items", label: "Items", type: "list", noun: "item", fields: [
      { key: "icon", label: "Icon", type: "image" },
      { key: "label", label: "Label", help: "Wrap words in **double asterisks** to make them bold." },
      { key: "text", label: "Text under the label (optional)", type: "textarea", rows: 2 },
      { key: "href", label: "Link (optional)" },
    ] },
  ],
  mediaRows: [
    ...headFields(true),
    { key: "plain", label: "Plain: white, wide picture, no divider (e.g. a single map row)", type: "bool" },
    { key: "background", label: "Background for the tinted rows (optional)", type: "image" },
    { key: "items", label: "Rows (picture side alternates)", type: "list", noun: "row", fields: [
      { key: "image", label: "Picture", type: "image" },
      { key: "imageAlt", label: "Picture description (for screen readers)" },
      { key: "title", label: "Title" },
      { key: "text", label: "Text", type: "rich", rows: 4 },
      { key: "linkLabel", label: "Link text (optional)", half: true },
      { key: "linkHref", label: "Link", half: true },
      { key: "anchor", label: "Anchor (for /page#anchor links, optional)" },
    ] },
  ],
  hoverCarousel: [
    ...headFields(true),
    { key: "linkLabel", label: "Text shown on hover", default: "Read More" },
    { key: "items", label: "Cards", type: "list", noun: "card", fields: [
      { key: "image", label: "Photo (280×340)", type: "image" },
      { key: "icon", label: "Icon shown on hover", type: "image" },
      { key: "label", label: "Title", type: "textarea", rows: 2, help: "Press Enter to break the title onto two lines." },
      { key: "href", label: "Link" },
    ] },
  ],
  cardSlider: [
    ...headFields(false),
    { key: "linkLabel", label: "Link text on every card", default: "Read More" },
    bgField,
    { key: "items", label: "Cards", type: "list", noun: "card", fields: [
      { key: "image", label: "Picture (380×262)", type: "image" },
      { key: "title", label: "Title" },
      { key: "text", label: "Text (optional)", type: "textarea", rows: 2 },
      { key: "href", label: "Link", half: true },
      { key: "linkLabel", label: "Link text (if different)", half: true },
    ] },
  ],
  cardGrid: [
    ...headFields(false),
    { key: "variant", label: "Card style", type: "select", default: "", options: [{ value: "", label: "Story cards (grey, share button)" }, { value: "tiles", label: "Tiles with a Read More link" }] },
    columnsField(4, 3),
    { key: "pageSize", label: "Cards before “Load more”", type: "number", default: 0, half: true, help: "0 shows every card." },
    { key: "linkLabel", label: "Link text on tiles", default: "Read More", half: true },
    { key: "allLabel", label: "Name of the “show all” filter", default: "All", half: true },
    { key: "items", label: "Cards", type: "list", noun: "card", fields: [
      { key: "image", label: "Picture", type: "image" },
      { key: "title", label: "Title (or a person's name)" },
      { key: "subtitle", label: "Small line under the title (optional, e.g. department)" },
      { key: "text", label: "Text (optional)", type: "textarea", rows: 2 },
      { key: "date", label: "Date (optional)", half: true },
      { key: "tags", label: "Filters this card belongs to", type: "tags", half: true, help: "Separate with commas, e.g. Customers, Employees" },
      { key: "href", label: "Link", half: true },
      { key: "linkLabel", label: "Link text (if different)", half: true },
    ] },
  ],
  faq: [
    ...headFields(true),
    { key: "items", label: "Questions", type: "list", noun: "question", fields: [
      { key: "q", label: "Question" },
      { key: "a", label: "Answer", type: "rich", rows: 4 },
    ] },
  ],
  gallery: [
    ...headFields(true),
    { key: "title", label: "Small red title above the pictures (optional)" },
    columnsField(4, ""),
    { key: "items", label: "Pictures", type: "list", noun: "picture", fields: [
      { key: "image", label: "Picture", type: "image" },
      { key: "alt", label: "Picture description (for screen readers)" },
      { key: "title", label: "Caption above the picture (optional)" },
      { key: "href", label: "Link (optional)", type: "file", half: true },
      { key: "linkLabel", label: "Button text under the picture (optional)", half: true },
    ] },
  ],
  profiles: [
    ...headFields(false),
    columnsField(4, 3),
    { key: "items", label: "People", type: "list", noun: "person", fields: [
      { key: "image", label: "Portrait (370×350)", type: "image" },
      { key: "name", label: "Name", half: true },
      { key: "role", label: "Role", half: true },
      { key: "href", label: "Link to profile (optional)" },
    ] },
  ],
  video: [
    ...headFields(true),
    { key: "src", label: "Video link", help: "A YouTube or Vimeo page link, or a link to an .mp4 file." },
    { key: "wide", label: "Full content width (otherwise 802px, centred)", type: "bool" },
    { key: "title", label: "Video name (for screen readers)" },
    { key: "poster", label: "Cover picture for .mp4 videos (optional)", type: "image" },
  ],
  contactForm: [
    { key: "accent", label: "Heading, red part", half: true },
    { key: "heading", label: "Heading, dark part", half: true },
    { key: "image", label: "Picture on the left", type: "image" },
    { key: "formUrl", label: "Form page shown on the right (optional)", help: "Leave empty for the standard enquiry form, https://mahindralogistics.com/logione.php. Paste another form page's link to show that one instead." },
  ],
  ctaBanner: [
    ...headFields(true),
    { key: "background", label: "Background picture", type: "image" },
    { key: "title", label: "Title on the picture" },
    { key: "text", label: "Text", type: "rich", rows: 3 },
    { key: "buttonLabel", label: "Button text", half: true },
    { key: "buttonHref", label: "Button link", type: "file", half: true },
  ],
  article: [
    { key: "variant", label: "Layout", type: "select", default: "story", options: [{ value: "story", label: "Story or blog (wide picture on top)" }, { value: "profile", label: "Profile (portrait beside the text)" }] },
    { key: "backLabel", label: "Back link text", half: true },
    { key: "backHref", label: "Back link goes to", half: true, help: "For example /stories, /blogs or /leadership-team. Leave empty for no back link." },
    { key: "image", label: "Picture (wide for stories, portrait for profiles)", type: "image" },
    { key: "imageAlt", label: "Picture description (for screen readers)" },
    { key: "title", label: "Title (stories) or name (profiles)" },
    { key: "subtitle", label: "Role or department, under the name (profiles)", half: true },
    { key: "heading", label: "Story title, under the line (profiles, optional)", half: true },
    { key: "text", label: "Text", type: "rich", rows: 14, help: "Blank line = new paragraph · “- ” bullet · “### ” heading · **bold** · [link text](/page) · a picture on its own line: ![description](picture link)" },
  ],
  docLibrary: [
    { key: "sections", label: "Section links across the top (optional)", type: "list", noun: "section", summary: (it) => it.label, fields: [
      { key: "label", label: "Name", half: true },
      { key: "href", label: "Link", half: true, help: "The section of the page being viewed is highlighted." },
    ] },
    { key: "menu", label: "Pages in this section, on the left (optional)", type: "list", noun: "page", summary: (it) => it.label, fields: [
      { key: "label", label: "Name", half: true },
      { key: "href", label: "Link", half: true, help: "The page being viewed is highlighted." },
    ] },
    { key: "heading", label: "Heading above the documents" },
    { key: "groups", label: "Years (shown in the Year filter, newest first)", type: "list", noun: "year", summary: (g) => `${g.label || "No year"} · ${(g.items || []).length} documents`, fields: [
      { key: "label", label: "Year (e.g. 2026 - 2027); leave empty for a list without a filter" },
      { key: "items", label: "Documents", type: "list", noun: "document", summary: (d) => [d.date, d.title].filter(Boolean).join(" · "), fields: [
        { key: "title", label: "Title" },
        { key: "date", label: "Published on (e.g. 21 December 2026)", half: true },
        { key: "href", label: "Link to the file (PDF or video)", type: "file", half: true },
      ] },
    ] },
    { key: "text", label: "Text under the documents (optional)", type: "rich", rows: 4 },
    { key: "emptyText", label: "Message for a year with no documents", help: "Leave empty for “No documents for this year.”" },
  ],
};

const plain = (s) => String(s || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();

function emptyItem(fields) {
  const o = {};
  for (const f of fields) {
    if (f.type === "list" || f.type === "tags") o[f.key] = [];
    else if (f.type === "bool") o[f.key] = !!f.default;
    else if (f.type === "number" || f.type === "select") {
      if (f.default !== undefined && f.default !== "") o[f.key] = f.default;
    } else o[f.key] = "";
  }
  return o;
}

// A comma-separated list that keeps what is typed (e.g. a trailing comma) until the field loses focus.
function TagsField({ f, value, onChange }) {
  const joined = (value || []).join(", ");
  const [text, setText] = useState(joined);
  const [focused, setFocused] = useState(false);
  return (
    <TextField
      size="small"
      fullWidth
      label={f.label}
      value={focused ? text : joined}
      onFocus={() => {
        setText(joined);
        setFocused(true);
      }}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean));
      }}
      onBlur={() => setFocused(false)}
      helperText={f.help || "Separate with commas"}
    />
  );
}

function ListField({ f, items, onChange, depth }) {
  const list = useList(items, onChange);
  const noun = f.noun || "item";
  const Noun = noun[0].toUpperCase() + noun.slice(1);
  return (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        {f.label}
        {items.length ? ` (${items.length})` : ""}
      </Typography>
      {items.map((it, i) => {
        const sub = f.summary ? f.summary(it) : plain(it.title || it.label || it.name || it.q || it.heading || it.alt || it.value);
        return (
          <ItemCard key={i} index={i} total={items.length} list={list} noun={noun} tone={depth % 2 ? "background.paper" : "grey.50"} title={<CardTitle sub={sub}>{`${Noun} ${i + 1}`}</CardTitle>}>
            <SchemaFields fields={f.fields} value={it} onChange={(next) => onChange(items.map((x, j) => (j === i ? next : x)))} depth={depth + 1} />
          </ItemCard>
        );
      })}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => list.add(emptyItem(f.fields))}>Add {noun}</Button>
      </Box>
    </Stack>
  );
}

function SchemaField({ f, value, set, depth }) {
  const v = value[f.key];
  switch (f.type) {
    case "image":
      return <ImageField label={f.label} value={v} onChange={(x) => set(f.key, x)} />;
    case "file":
      return <FileLinkField label={f.label} value={v} onChange={(x) => set(f.key, x)} help={f.help} compact={!!f.half} />;
    case "rich":
      return <RichTextField label={f.label} value={v} onChange={(x) => set(f.key, x)} rows={f.rows} help={f.help || RICH_HELP} />;
    case "textarea":
      return (
        <TextField
          multiline
          minRows={f.rows || 3}
          fullWidth
          label={f.label}
          value={v || ""}
          onChange={(e) => set(f.key, e.target.value)}
          helperText={f.help || (f.type === "rich" ? RICH_HELP : undefined)}
        />
      );
    case "number":
      return (
        <TextField
          size="small"
          type="number"
          fullWidth
          label={f.label}
          value={v ?? ""}
          placeholder={f.default != null ? String(f.default) : undefined}
          InputLabelProps={{ shrink: true }}
          onChange={(e) => set(f.key, e.target.value === "" ? undefined : Number(e.target.value))}
          helperText={f.help}
        />
      );
    case "bool":
      return (
        <FormControlLabel
          sx={{ alignSelf: "flex-start", mr: 0 }}
          control={<Switch checked={v ?? !!f.default} onChange={(e) => set(f.key, e.target.checked)} />}
          label={f.label}
        />
      );
    case "select": {
      const opts = typeof f.options === "function" ? f.options(value) : f.options;
      const cur = v ?? f.default ?? "";
      const known = opts.some((o) => o.value === cur);
      return (
        <TextField select size="small" fullWidth label={f.label} value={known ? cur : ""} onChange={(e) => set(f.key, e.target.value)} helperText={f.help} disabled={!opts.length}>
          {opts.map((o) => (
            <MenuItem key={String(o.value)} value={o.value}>{o.label}</MenuItem>
          ))}
        </TextField>
      );
    }
    case "tags":
      return <TagsField f={f} value={v} onChange={(x) => set(f.key, x)} />;
    case "list":
      return <ListField f={f} items={v || []} onChange={(x) => set(f.key, x)} depth={depth} />;
    default:
      return (
        <TextField
          size="small"
          fullWidth
          label={f.label}
          value={v ?? ""}
          placeholder={f.default}
          InputLabelProps={f.default ? { shrink: true } : undefined}
          onChange={(e) => set(f.key, e.target.value)}
          helperText={f.help}
        />
      );
  }
}

// Draws a field list; two fields marked `half` in a row share one line.
function SchemaFields({ fields, value, onChange, depth = 0 }) {
  const set = (key, v) => onChange({ ...value, [key]: v });
  const out = [];
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    const g = fields[i + 1];
    if (f.half && g?.half) {
      out.push(
        <Stack key={f.key} direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="flex-start">
          <SchemaField f={f} value={value} set={set} depth={depth} />
          <SchemaField f={g} value={value} set={set} depth={depth} />
        </Stack>
      );
      i++;
    } else {
      out.push(<SchemaField key={f.key} f={f} value={value} set={set} depth={depth} />);
    }
  }
  return <>{out}</>;
}

// One line describing a block, shown while its card is closed.
function blockSummary(b) {
  const count = (arr, one, many = `${one}s`) => {
    const n = (arr || []).length;
    return `${n} ${n === 1 ? one : many}`;
  };
  const title = [b.headingAccent ?? b.accent, b.heading].filter(Boolean).join(" ");
  const withTitle = (extra) => [title, extra].filter(Boolean).join(" · ");
  switch (b.type) {
    case "textBlock":
      return title || plain(b.text).slice(0, 120);
    case "stats":
      return withTitle((b.items || []).map((it) => it.value).join(" · "));
    case "serviceTabs":
      return withTitle((b.tabs || []).map((t) => t.label).join(", "));
    case "iconCards":
    case "cardSlider":
      return withTitle(count(b.items, "card"));
    case "cardGrid": {
      const tags = [...new Set((b.items || []).flatMap((it) => it.tags || []))];
      return withTitle([count(b.items, "card"), tags.length ? `filters: ${tags.join(", ")}` : ""].filter(Boolean).join(" · "));
    }
    case "iconGrid":
      return withTitle(count(b.items, "item"));
    case "hoverCarousel":
      return withTitle(count(b.items, "card"));
    case "mediaRows":
      return withTitle(count(b.items, "row"));
    case "faq":
      return withTitle(count(b.items, "question"));
    case "gallery":
      return withTitle(count(b.items, "picture"));
    case "profiles":
      return withTitle(count(b.items, "person", "people"));
    case "video":
      return withTitle(b.src);
    case "contactForm":
      return withTitle(b.formUrl ? `shows ${b.formUrl}` : "");
    case "ctaBanner":
      return title || plain(b.title);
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
    case "article":
      return [b.title, b.subtitle].filter(Boolean).join(" · ");
    case "docLibrary":
      return [b.heading, `${(b.groups || []).reduce((n, g) => n + (g.items || []).length, 0)} documents`].filter(Boolean).join(" · ");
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
          <Chip size="small" label={BLOCK_LABELS[block.type] || block.type} sx={{ flexShrink: 0 }} />
          <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>{blockSummary(block)}</Typography>
        </Stack>
      }
    >
        <TextField
          select
          size="small"
          label="Block type"
          value={block.type}
          onChange={(e) => {
            if (e.target.value === block.type) return;
            const pristine = JSON.stringify(block) === JSON.stringify({ type: block.type, ...BLOCK_DEFAULTS[block.type] });
            if (!pristine && !confirm("Change the block type? This block's current content will be cleared.")) return;
            onChange({ type: e.target.value, ...structuredClone(BLOCK_DEFAULTS[e.target.value] || {}) });
          }}
          sx={{ minWidth: 240, alignSelf: "flex-start" }}
        >
          {BLOCK_GROUPS.flatMap((g) => [
            <ListSubheader key={g.label}>{g.label}</ListSubheader>,
            ...g.types.map((t) => (
              <MenuItem key={t} value={t}>{BLOCK_LABELS[t] || t}</MenuItem>
            )),
          ])}
        </TextField>

        {BLOCK_SCHEMAS[block.type] && <SchemaFields fields={BLOCK_SCHEMAS[block.type]} value={block} onChange={onChange} />}

        {block.type === "heading" && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField size="small" fullWidth label="Heading text" value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} />
            <TextField select size="small" label="Size" value={block.level} onChange={(e) => onChange({ ...block, level: Number(e.target.value) })} sx={{ minWidth: 140 }}>
              <MenuItem value={2}>Large (36px)</MenuItem>
              <MenuItem value={3}>Medium (20px)</MenuItem>
              <MenuItem value={4}>Small (18px)</MenuItem>
            </TextField>
            <TextField select size="small" label="Align" value={block.align} onChange={(e) => onChange({ ...block, align: e.target.value })} sx={{ minWidth: 140 }}>
              <MenuItem value="left">Left</MenuItem>
              <MenuItem value="center">Center</MenuItem>
            </TextField>
          </Stack>
        )}

        {block.type === "paragraph" && (
          <TextField multiline minRows={3} fullWidth label="Paragraph" value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} helperText="Wrap words in **double asterisks** to make them bold." />
        )}

        {block.type === "image" && (
          <>
            <ImageField label="Image" value={block.src} onChange={(src) => onChange({ ...block, src })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" type="number" label="Height (px)" value={block.height} onChange={(e) => onChange({ ...block, height: Number(e.target.value) })} sx={{ maxWidth: 180 }} />
              <TextField size="small" fullWidth label="Description (for screen readers; empty if decorative)" value={block.alt || ""} onChange={(e) => onChange({ ...block, alt: e.target.value })} />
            </Stack>
          </>
        )}

        {block.type === "documents" && (
          <ListEditor
            items={block.items}
            onChange={(items) => onChange({ ...block, items })}
            fields={[{ key: "title", label: "Document name" }, { key: "href", label: "Link (optional)", type: "file" }]}
            addLabel="document"
          />
        )}

        {block.type === "cards" && (
          <ListEditor
            items={block.items}
            onChange={(items) => onChange({ ...block, items })}
            fields={[{ key: "title", label: "Card title" }, { key: "text", label: "Card text" }, { key: "icon", label: "Icon picture link (40×40, optional)" }]}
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
              <TextField size="small" fullWidth label="Extra link with arrow (optional, e.g. Current Openings)" value={block.extraLabel || ""} onChange={(e) => onChange({ ...block, extraLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Extra link" value={block.extraHref || ""} onChange={(e) => onChange({ ...block, extraHref: e.target.value })} />
            </Stack>
            <FormControlLabel
              sx={{ alignSelf: "flex-start", mr: 0 }}
              control={<Switch checked={block.divider !== false} onChange={(e) => onChange({ ...block, divider: e.target.checked })} />}
              label="Thin line above the link"
            />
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

// Search words for the page list: a pasted full link counts as its path ("https://site/a/b" → "a/b").
function pageQueryWords(query) {
  return query.trim().toLowerCase().replace(/^https?:\/\/[^/]+/, "").replace(/^\/+/, "").split(/\s+/).filter(Boolean);
}

function PagesTab({ data, setData }) {
  const [sel, setSel] = useState(0);
  const [query, setQuery] = useState("");
  const listRef = useRef(null);
  const pages = data.pages;
  const page = pages[sel];

  // Every word must appear in the page name or its URL. Keeps each page's real index for selecting it.
  const words = pageQueryWords(query);
  const shown = pages
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => words.every((w) => `${p.title} /${p.slug}`.toLowerCase().includes(w)));

  // Keep the selected page visible in the scrolling list: after picking one, adding one (it goes at the
  // end), or clearing the search (the full list is back).
  // Only the list scrolls (never the window), and only if the page is out of view: then it's centred.
  const searching = words.length > 0;
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector(".Mui-selected");
    if (!item) return;
    const hidden = item.offsetTop < list.scrollTop || item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight;
    if (hidden) list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  }, [sel, searching]);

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
    setQuery(""); // so the new page shows in the list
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
      {/* On wide screens the list stays in view beside the editor (below the 64px top bar) and scrolls
          on its own; stacked on small screens, it's capped so the editor below stays within reach. */}
      <Card
        sx={{
          display: "flex",
          flexDirection: "column",
          position: { md: "sticky" },
          top: { md: 88 },
          maxHeight: { xs: "60vh", md: "calc(100vh - 112px)" },
        }}
      >
        <CardHeader
          title="All pages"
          subheader={words.length ? `${shown.length} of ${pages.length}` : `${pages.length} pages`}
          titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }}
          subheaderTypographyProps={{ variant: "caption" }}
          action={<Button size="small" startIcon={<AddIcon />} onClick={addPage}>Add new</Button>}
        />
        <Box sx={{ px: 2, pb: 1.5 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search by name or URL"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && shown.length) selectPage(shown[0].i);
              if (e.key === "Escape") setQuery("");
            }}
            inputProps={{ "aria-label": "Search pages" }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: query ? (
                <InputAdornment position="end">
                  <IconButton size="small" edge="end" aria-label="Clear search" onClick={() => setQuery("")}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Box>
        <Divider />
        <List ref={listRef} dense disablePadding sx={{ overflowY: "auto", flex: 1, minHeight: 0 }}>
          {shown.map(({ p, i }) => (
            <ListItemButton key={p.slug} selected={i === sel} onClick={() => selectPage(i)}>
              <ListItemText primary={p.title} secondary={`/${p.slug}`} />
            </ListItemButton>
          ))}
          {shown.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
              No page matches “{query.trim()}”.
            </Typography>
          )}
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
            <TextField
              size="small"
              type="number"
              label="Start a new line after link number"
              helperText="Live breaks after the 2nd link (Connecting India). 0 = no forced break."
              value={f.policyBreakAfter ?? 0}
              onChange={(e) => setFooter({ policyBreakAfter: Math.max(0, Number(e.target.value) || 0) })}
              inputProps={{ min: 0 }}
              sx={{ maxWidth: 320 }}
            />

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
  const [pdf, setPdf] = useState("");
  return (
    <Stack spacing={3}>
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
      <Card>
        <CardHeader title="Upload a PDF" titleTypographyProps={{ variant: "subtitle1", fontWeight: 600 }} />
        <Divider />
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Upload a PDF (up to {PDF_MAX_MB} MB) to get a link you can paste into any link field or into text as [name](link).
              Document link fields on pages also have their own Upload PDF / Replace PDF button.
            </Typography>
            <FileLinkField label="PDF link" value={pdf} onChange={setPdf} />
            {pdf && <Typography variant="body2" sx={{ wordBreak: "break-all" }}>Link: <code>{pdf}</code></Typography>}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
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
    const request = { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) };
    let res;
    try {
      // With MLL_WEB_API: PUT straight to it; it keeps the previous content as a restorable revision.
      res = apiEnabled()
        ? await apiFetch("/admin/content", { ...request, token: readToken(), timeout: 60000 })
        : await fetch("/api/admin/content", request);
    } catch (err) {
      setToast({ severity: "error", msg: err.message });
      return;
    }
    const json = await res.json().catch(() => ({}));
    setToast(res.ok ? { severity: "success", msg: "Changes saved" } : { severity: "error", msg: json.error || `Save failed (${res.status})` });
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
