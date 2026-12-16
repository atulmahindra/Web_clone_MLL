"use client";

import { useState } from "react";
import {
  Alert, AppBar, Box, Button, Card, CardActionArea, CardContent, CardHeader, Chip, Divider, Drawer,
  IconButton, InputAdornment, Link, List, ListItemButton, ListItemIcon, ListItemText, Snackbar,
  Stack, TextField, Toolbar, Typography, MenuItem, useMediaQuery,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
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
const BLOCK_TYPES = ["heading", "paragraph", "image", "documents", "cards", "carousel", "feature", "stories"];
const BLOCK_DEFAULTS = {
  heading: { text: "", level: 2, align: "left" },
  paragraph: { text: "" },
  image: { src: "", height: 80 },
  documents: { items: [] },
  cards: { items: [] },
  carousel: { interval: 6000, slides: [] },
  feature: { image: "", imageAlt: "", imageWidth: 120, imageSide: "left", text: "", linkLabel: "Read More", linkHref: "" },
  stories: { background: "", panelImage: "", panelImageAlt: "", panelLabel: "View All", panelHref: "", tabs: [{ label: "Customers", items: [] }] },
};
const EMPTY_STORY = { image: "", title: "", name: "", role: "", href: "" };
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

export default function AdminPanel({ initial }) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));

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

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1, bgcolor: "#1d2327" }} elevation={0}>
        <Toolbar>
          {isMobile && (
            <IconButton color="inherit" aria-label="Open menu" onClick={() => setNavOpen(true)} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" noWrap sx={{ fontWeight: 600, mr: { xs: 1, md: 3 } }}>Site admin</Typography>
          <Link href="/" target="_blank" rel="noreferrer" color="inherit" underline="hover" sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 0.5 }}>
            Visit site <OpenInNewIcon fontSize="inherit" />
          </Link>
          <Box sx={{ flexGrow: 1 }} />
          <Button color="inherit" onClick={logout} sx={{ mr: 1, minWidth: 0 }} startIcon={<LogoutIcon />}>
            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Log out</Box>
          </Button>
          <Button variant="contained" onClick={save} startIcon={<SaveIcon />} sx={{ minWidth: 0 }}>
            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Save changes</Box>
            <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>Save</Box>
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? navOpen : true}
        onClose={() => setNavOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", bgcolor: "#1d2327", color: "#f0f0f1", borderRight: 0 },
        }}
      >
        <Toolbar />
        <List>
          {MENU.map((m) => (
            <ListItemButton
              key={m.key}
              selected={tab === m.key}
              onClick={() => {
                setTab(m.key);
                setNavOpen(false);
              }}
              sx={{
                color: "#f0f0f1",
                "&.Mui-selected": { bgcolor: "#2271b1", color: "#fff" },
                "&.Mui-selected:hover": { bgcolor: "#135e96" },
                "&:hover": { color: "#72aee6", bgcolor: "rgba(255,255,255,0.06)" },
              }}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>{m.icon}</ListItemIcon>
              <ListItemText primary={m.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, mt: 8, minWidth: 0, bgcolor: "background.default" }}>
        <Typography variant="h5" component="h1" sx={{ mb: 3, fontWeight: 400 }}>{title}</Typography>
        {tab === "dashboard" && <DashboardTab data={data} setTab={setTab} />}
        {tab === "pages" && <PagesTab data={data} setData={setData} />}
        {tab === "site" && <SiteTab data={data} setData={setData} />}
        {tab === "images" && <ImagesTab />}
      </Box>

      <Snackbar open={Boolean(toast)} autoHideDuration={4000} onClose={() => setToast(null)} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        {toast ? <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>{toast.msg}</Alert> : <span />}
      </Snackbar>
    </Box>
  );
}
