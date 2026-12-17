"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import {
  Alert, AppBar, Box, Button, Card, CardActionArea, CardContent, CardHeader, Chip, Divider, Drawer,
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
        <Box component="img" src={value} alt="" sx={{ maxHeight: 90, alignSelf: "flex-start", border: "1px solid", borderColor: "divider", p: 0.5, bgcolor: "#fff" }} />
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

function SlidesEditor({ block, onChange }) {
  const slides = block.slides || [];
  const setSlides = (next) => onChange({ ...block, slides: next });
  const setSlide = (i, patch) => setSlides(slides.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i, d) => {
    const next = [...slides];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setSlides(next);
  };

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
        <Card key={i} variant="outlined" sx={{ bgcolor: "grey.50" }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" fontWeight={600}>Slide {i + 1}{s.title ? ` · ${s.title}` : ""}</Typography>
              <Stack direction="row">
                <IconButton aria-label="Move slide up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpwardIcon /></IconButton>
                <IconButton aria-label="Move slide down" disabled={i === slides.length - 1} onClick={() => move(i, 1)}><ArrowDownwardIcon /></IconButton>
                <IconButton aria-label="Remove slide" color="error" onClick={() => setSlides(slides.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
              </Stack>
            </Stack>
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
          </CardContent>
        </Card>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setSlides([...slides, { ...EMPTY_SLIDE }])}>Add slide</Button>
      </Box>
    </Stack>
  );
}

function StoriesEditor({ block, onChange }) {
  const tabs = block.tabs || [];
  const setTabs = (next) => onChange({ ...block, tabs: next });
  const setTab = (ti, patch) => setTabs(tabs.map((t, j) => (j === ti ? { ...t, ...patch } : t)));
  const setItems = (ti, items) => setTab(ti, { items });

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
        <Card key={ti} variant="outlined" sx={{ bgcolor: "grey.50" }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField size="small" fullWidth label={`Tab ${ti + 1} name`} value={t.label || ""} onChange={(e) => setTab(ti, { label: e.target.value })} />
              <Chip size="small" label={`${(t.items || []).length} stories`} />
              <Button color="error" onClick={() => setTabs(tabs.filter((_, j) => j !== ti))}>Remove tab</Button>
            </Stack>
            {(t.items || []).map((it, i) => {
              const items = t.items;
              const setItem = (patch) => setItems(ti, items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              const move = (d) => {
                const next = [...items];
                [next[i], next[i + d]] = [next[i + d], next[i]];
                setItems(ti, next);
              };
              return (
                <Card key={i} variant="outlined">
                  <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>Story {i + 1}{it.title ? ` · ${it.title}` : ""}</Typography>
                      <Stack direction="row" flexShrink={0}>
                        <IconButton aria-label="Move story up" disabled={i === 0} onClick={() => move(-1)}><ArrowUpwardIcon /></IconButton>
                        <IconButton aria-label="Move story down" disabled={i === items.length - 1} onClick={() => move(1)}><ArrowDownwardIcon /></IconButton>
                        <IconButton aria-label="Remove story" color="error" onClick={() => setItems(ti, items.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
                      </Stack>
                    </Stack>
                    <ImageField label="Image (465×320)" value={it.image} onChange={(image) => setItem({ image })} />
                    <TextField size="small" fullWidth label="Title" value={it.title || ""} onChange={(e) => setItem({ title: e.target.value })} />
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                      <TextField size="small" fullWidth label="Person name (optional)" value={it.name || ""} onChange={(e) => setItem({ name: e.target.value })} />
                      <TextField size="small" fullWidth label="Department (optional)" value={it.role || ""} onChange={(e) => setItem({ role: e.target.value })} />
                    </Stack>
                    <TextField size="small" fullWidth label="Read More link" value={it.href || ""} onChange={(e) => setItem({ href: e.target.value })} />
                  </CardContent>
                </Card>
              );
            })}
            <Box>
              <Button size="small" startIcon={<AddIcon />} onClick={() => setItems(ti, [...(t.items || []), { ...EMPTY_STORY }])}>Add story</Button>
            </Box>
          </CardContent>
        </Card>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setTabs([...tabs, { label: "New tab", items: [] }])}>Add tab</Button>
      </Box>
    </Stack>
  );
}

function SolutionsEditor({ block, onChange }) {
  const items = block.items || [];
  const setItems = (next) => onChange({ ...block, items: next });
  const setItem = (i, patch) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setItems(next);
  };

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
        <Card key={i} variant="outlined" sx={{ bgcolor: "grey.50" }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>Tile {i + 1}{it.title ? ` · ${it.title}` : ""}</Typography>
              <Stack direction="row" flexShrink={0}>
                <IconButton aria-label="Move tile up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpwardIcon /></IconButton>
                <IconButton aria-label="Move tile down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDownwardIcon /></IconButton>
                <IconButton aria-label="Remove tile" color="error" onClick={() => setItems(items.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
              </Stack>
            </Stack>
            <ImageField label="Photo (tall, e.g. 324×515)" value={it.image} onChange={(image) => setItem(i, { image })} />
            <ImageField label="Icon (shown on hover, 70×70)" value={it.icon} onChange={(icon) => setItem(i, { icon })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Title" value={it.title || ""} onChange={(e) => setItem(i, { title: e.target.value })} />
              <TextField size="small" fullWidth label="Link" value={it.href || ""} onChange={(e) => setItem(i, { href: e.target.value })} />
            </Stack>
            <TextField multiline minRows={2} fullWidth label="Description (shown on hover)" value={it.text || ""} onChange={(e) => setItem(i, { text: e.target.value })} />
          </CardContent>
        </Card>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setItems([...items, { ...EMPTY_SOLUTION }])}>Add tile</Button>
      </Box>
    </Stack>
  );
}

function PeopleEditor({ block, onChange }) {
  const items = block.items || [];
  const setItems = (next) => onChange({ ...block, items: next });
  const setItem = (i, patch) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setItems(next);
  };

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
        <Card key={i} variant="outlined" sx={{ bgcolor: "grey.50" }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>Person {i + 1}{it.name ? ` · ${it.name}` : ""}</Typography>
              <Stack direction="row" flexShrink={0}>
                <IconButton aria-label="Move person up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpwardIcon /></IconButton>
                <IconButton aria-label="Move person down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDownwardIcon /></IconButton>
                <IconButton aria-label="Remove person" color="error" onClick={() => setItems(items.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
              </Stack>
            </Stack>
            <ImageField label="Photo (600×500)" value={it.image} onChange={(image) => setItem(i, { image })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Name" value={it.name || ""} onChange={(e) => setItem(i, { name: e.target.value })} />
              <TextField size="small" fullWidth label="Department" value={it.role || ""} onChange={(e) => setItem(i, { role: e.target.value })} />
            </Stack>
            <TextField size="small" fullWidth label="Link" value={it.href || ""} onChange={(e) => setItem(i, { href: e.target.value })} />
            <TextField multiline minRows={2} fullWidth label="Quote (cut to 3 lines on the card)" value={it.quote || ""} onChange={(e) => setItem(i, { quote: e.target.value })} />
          </CardContent>
        </Card>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setItems([...items, { ...EMPTY_PERSON }])}>Add person</Button>
      </Box>
    </Stack>
  );
}

function InvestorEditor({ block, onChange }) {
  const stats = block.stats || [];
  const setStats = (next) => onChange({ ...block, stats: next });
  const setStat = (i, patch) => setStats(stats.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i, d) => {
    const next = [...stats];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setStats(next);
  };

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
      </Stack>
      <ImageField label="Photo (800×498)" value={block.image} onChange={(image) => onChange({ ...block, image })} />
      <TextField size="small" fullWidth label="Photo description (for screen readers)" value={block.imageAlt || ""} onChange={(e) => onChange({ ...block, imageAlt: e.target.value })} />
      {stats.map((s, i) => (
        <Card key={i} variant="outlined" sx={{ bgcolor: "grey.50" }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>Figure {i + 1}{s.label ? ` · ${s.label}` : ""}</Typography>
              <Stack direction="row" flexShrink={0}>
                <IconButton aria-label="Move figure up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpwardIcon /></IconButton>
                <IconButton aria-label="Move figure down" disabled={i === stats.length - 1} onClick={() => move(i, 1)}><ArrowDownwardIcon /></IconButton>
                <IconButton aria-label="Remove figure" color="error" onClick={() => setStats(stats.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
              </Stack>
            </Stack>
            <TextField size="small" fullWidth label="Label (e.g. Consolidated Revenue)" value={s.label || ""} onChange={(e) => setStat(i, { label: e.target.value })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Value, red (e.g. ₹ 6,999)" value={s.value || ""} onChange={(e) => setStat(i, { value: e.target.value })} />
              <TextField size="small" fullWidth label="Unit, dark (e.g. Crores)" value={s.unit || ""} onChange={(e) => setStat(i, { unit: e.target.value })} />
            </Stack>
            <TextField size="small" fullWidth label="Small note (optional, e.g. YoY Growth 15%)" value={s.note || ""} onChange={(e) => setStat(i, { note: e.target.value })} />
          </CardContent>
        </Card>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setStats([...stats, { ...EMPTY_STAT }])}>Add figure</Button>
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
  const setItems = (next) => onChange({ ...block, items: next });
  const setItem = (i, patch) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setItems(next);
  };

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
      </Stack>
      <ImageField label="Section background (optional)" value={block.background} onChange={(background) => onChange({ ...block, background })} />
      {items.map((it, i) => (
        <Card key={i} variant="outlined" sx={{ bgcolor: "grey.50" }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>Card {i + 1}{it.title ? ` · ${it.title.replace(/\n/g, " ")}` : ""}</Typography>
              <Stack direction="row" flexShrink={0}>
                <IconButton aria-label="Move card up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpwardIcon /></IconButton>
                <IconButton aria-label="Move card down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDownwardIcon /></IconButton>
                <IconButton aria-label="Remove card" color="error" onClick={() => setItems(items.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
              </Stack>
            </Stack>
            <ImageField label="Icon (50×50)" value={it.icon} onChange={(icon) => setItem(i, { icon })} />
            <TextField multiline minRows={2} fullWidth label="Title" value={it.title || ""} onChange={(e) => setItem(i, { title: e.target.value })} helperText="Press Enter to start a new line." />
            <TextField size="small" fullWidth label="E-mail (shown as a link, optional)" value={it.email || ""} onChange={(e) => setItem(i, { email: e.target.value })} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Button text (optional)" value={it.buttonLabel || ""} onChange={(e) => setItem(i, { buttonLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Button link" value={it.buttonHref || ""} onChange={(e) => setItem(i, { buttonHref: e.target.value })} />
            </Stack>
          </CardContent>
        </Card>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setItems([...items, { ...EMPTY_CONTACT }])}>Add card</Button>
      </Box>
    </Stack>
  );
}

function LogoCardsEditor({ block, onChange }) {
  const items = block.items || [];
  const setItems = (next) => onChange({ ...block, items: next });
  const setItem = (i, patch) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setItems(next);
  };

  return (
    <Stack spacing={2}>
      <ImageField label="Card background (optional)" value={block.background} onChange={(background) => onChange({ ...block, background })} />
      {items.map((it, i) => (
        <Card key={i} variant="outlined" sx={{ bgcolor: "grey.50" }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>Card {i + 1}{it.logoAlt ? ` · ${it.logoAlt}` : ""}</Typography>
              <Stack direction="row" flexShrink={0}>
                <IconButton aria-label="Move card up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpwardIcon /></IconButton>
                <IconButton aria-label="Move card down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDownwardIcon /></IconButton>
                <IconButton aria-label="Remove card" color="error" onClick={() => setItems(items.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
              </Stack>
            </Stack>
            <ImageField label="Logo" value={it.logo} onChange={(logo) => setItem(i, { logo })} />
            <TextField size="small" fullWidth label="Logo name (for screen readers)" value={it.logoAlt || ""} onChange={(e) => setItem(i, { logoAlt: e.target.value })} />
            <TextField multiline minRows={3} fullWidth label="Text" value={it.text || ""} onChange={(e) => setItem(i, { text: e.target.value })} helperText="Wrap words in **double asterisks** to make them bold." />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField size="small" fullWidth label="Link text" value={it.linkLabel || ""} onChange={(e) => setItem(i, { linkLabel: e.target.value })} />
              <TextField size="small" fullWidth label="Link" value={it.linkHref || ""} onChange={(e) => setItem(i, { linkHref: e.target.value })} helperText="Leave empty to hide the link" />
            </Stack>
          </CardContent>
        </Card>
      ))}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setItems([...items, { ...EMPTY_LOGO_CARD }])}>Add card</Button>
      </Box>
    </Stack>
  );
}

function InsightsEditor({ block, onChange }) {
  const tabs = block.tabs || [];
  const setTabs = (next) => onChange({ ...block, tabs: next });
  const setTab = (ti, patch) => setTabs(tabs.map((t, j) => (j === ti ? { ...t, ...patch } : t)));

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField size="small" fullWidth label="Heading, red part" value={block.headingAccent || ""} onChange={(e) => onChange({ ...block, headingAccent: e.target.value })} />
        <TextField size="small" fullWidth label="Heading, dark part" value={block.heading || ""} onChange={(e) => onChange({ ...block, heading: e.target.value })} />
      </Stack>

      {tabs.map((t, ti) => {
        const f = t.featured || {};
        const items = t.items || [];
        const setFeatured = (patch) => setTab(ti, { featured: { ...f, ...patch } });
        const setItems = (next) => setTab(ti, { items: next });
        return (
          <Card key={ti} variant="outlined" sx={{ bgcolor: "grey.50" }}>
            <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <TextField size="small" fullWidth label={`Tab ${ti + 1} name`} value={t.label || ""} onChange={(e) => setTab(ti, { label: e.target.value })} />
                <Chip size="small" label={`${items.length} in list`} />
                <Button color="error" onClick={() => setTabs(tabs.filter((_, j) => j !== ti))}>Remove tab</Button>
              </Stack>

              <Typography variant="body2" color="text.secondary">Featured item (large, on the left)</Typography>
              <ImageField label="Featured image (650×321)" value={f.image} onChange={(image) => setFeatured({ image })} />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField size="small" fullWidth label="Featured title" value={f.title || ""} onChange={(e) => setFeatured({ title: e.target.value })} />
                <TextField size="small" fullWidth label="Featured link" value={f.href || ""} onChange={(e) => setFeatured({ href: e.target.value })} />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField size="small" fullWidth label="Button text (e.g. View More)" value={t.moreLabel || ""} onChange={(e) => setTab(ti, { moreLabel: e.target.value })} />
                <TextField size="small" fullWidth label="Button link" value={t.moreHref || ""} onChange={(e) => setTab(ti, { moreHref: e.target.value })} helperText="Leave empty to hide the button" />
              </Stack>

              <Typography variant="body2" color="text.secondary">List (scrolls, on the right)</Typography>
              {items.map((it, i) => {
                const setItem = (patch) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
                const move = (d) => {
                  const next = [...items];
                  [next[i], next[i + d]] = [next[i + d], next[i]];
                  setItems(next);
                };
                return (
                  <Card key={i} variant="outlined">
                    <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>Item {i + 1}{it.title ? ` · ${it.title}` : ""}</Typography>
                        <Stack direction="row" flexShrink={0}>
                          <IconButton aria-label="Move item up" disabled={i === 0} onClick={() => move(-1)}><ArrowUpwardIcon /></IconButton>
                          <IconButton aria-label="Move item down" disabled={i === items.length - 1} onClick={() => move(1)}><ArrowDownwardIcon /></IconButton>
                          <IconButton aria-label="Remove item" color="error" onClick={() => setItems(items.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
                        </Stack>
                      </Stack>
                      <ImageField label="Thumbnail (650×321)" value={it.image} onChange={(image) => setItem({ image })} />
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <TextField size="small" fullWidth label="Title" value={it.title || ""} onChange={(e) => setItem({ title: e.target.value })} />
                        <TextField size="small" fullWidth label="Link" value={it.href || ""} onChange={(e) => setItem({ href: e.target.value })} />
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
              <Box>
                <Button size="small" startIcon={<AddIcon />} onClick={() => setItems([...items, { ...EMPTY_INSIGHT }])}>Add list item</Button>
              </Box>
            </CardContent>
          </Card>
        );
      })}
      <Box>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setTabs([...tabs, structuredClone(EMPTY_INSIGHT_TAB)])}>Add tab</Button>
      </Box>
    </Stack>
  );
}

function BlockEditor({ block, index, total, onChange, onMove, onRemove }) {
  return (
    <Card variant="outlined">
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <TextField
            select
            size="small"
            label="Block type"
            value={block.type}
            onChange={(e) => onChange({ type: e.target.value, ...BLOCK_DEFAULTS[e.target.value] })}
            sx={{ minWidth: 180 }}
          >
            {BLOCK_TYPES.map((t) => (
              <MenuItem key={t} value={t}>{t}</MenuItem>
            ))}
          </TextField>
          <Stack direction="row">
            <IconButton aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUpwardIcon /></IconButton>
            <IconButton aria-label="Move down" disabled={index === total - 1} onClick={() => onMove(1)}><ArrowDownwardIcon /></IconButton>
            <IconButton aria-label="Remove block" color="error" onClick={onRemove}><DeleteIcon /></IconButton>
          </Stack>
        </Stack>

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
      </CardContent>
    </Card>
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
  function addPage() {
    const n = pages.length + 1;
    const next = [...pages, { slug: `new-page-${n}`, title: "New page", banner: { image: "", title: "New page", crumbs: [] }, blocks: [] }];
    setData({ ...data, pages: next });
    setSel(next.length - 1);
  }
  function deletePage() {
    if (!confirm(`Delete page "${page.title}"? Its URL will return 404.`)) return;
    setData({ ...data, pages: pages.filter((_, i) => i !== sel) });
    setSel(0);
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
            <ListItemButton key={p.slug} selected={i === sel} onClick={() => setSel(i)}>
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
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="subtitle1" fontWeight={600}>Content blocks</Typography>
                <Chip size="small" label={`${page.blocks.length} blocks`} />
              </Stack>
              <Stack spacing={2}>
                {page.blocks.map((b, i) => (
                  <BlockEditor
                    key={i}
                    block={b}
                    index={i}
                    total={page.blocks.length}
                    onChange={(nb) => setBlocks(page.blocks.map((x, j) => (j === i ? nb : x)))}
                    onMove={(d) => {
                      const next = [...page.blocks];
                      [next[i], next[i + d]] = [next[i + d], next[i]];
                      setBlocks(next);
                    }}
                    onRemove={() => setBlocks(page.blocks.filter((_, j) => j !== i))}
                  />
                ))}
                <Box>
                  <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setBlocks([...page.blocks, { type: "paragraph", ...BLOCK_DEFAULTS.paragraph }])}>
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
          <ListEditor
            items={data.nav}
            onChange={(nav) => setData({ ...data, nav })}
            fields={[{ key: "label", label: "Label" }, { key: "href", label: "Link (e.g. /our-brand-story)" }]}
            addLabel="menu item"
          />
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
