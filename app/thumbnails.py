"""
Small cached WebP thumbnails for images shown at thumbnail size (featured sidebar/strip).

Sources are looked up in the local upload dir by filename; thumbnails are written to
app/static/thumbs/ (served at /static/thumbs/ in dev) and, when the static generator
asks, mirrored into the build so they ship with the next deploy.
"""
import logging
import shutil
from pathlib import Path
from typing import Optional
from urllib.parse import urlparse, unquote

from app.settings import settings

logger = logging.getLogger(__name__)

THUMB_DIR = Path(settings.static_dir) / "thumbs"
THUMB_URL_PREFIX = "/static/thumbs/"
SHORT_SIDE = 280          # covers a 64px square and a 200x125 card at 2x
MAX_ASPECT = 1.6          # crop very wide/tall images so the long side stays small
QUALITY = 80


def _source_path(image_url: str) -> Optional[Path]:
    """Map an uploaded-image URL to its file in the local upload dir, if it's one of ours."""
    if not image_url:
        return None
    parsed = urlparse(image_url)
    path = unquote(parsed.path)
    if parsed.netloc:
        site_host = urlparse(settings.site_url).netloc
        media_host = urlparse(settings.server_ftp_media_site_path).netloc
        if parsed.netloc not in (site_host, media_host):
            return None
    for prefix in ("/static/upload/", "/upload/"):
        if path.startswith(prefix):
            name = path[len(prefix):]
            src = Path(settings.local_upload_path) / name
            return src if src.is_file() else None
    return None


def _render(src: Path, dst: Path) -> None:
    from PIL import Image, ImageOps

    with Image.open(src) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA" if "transparency" in img.info or img.mode in ("LA", "P") else "RGB")
        w, h = img.size
        # Crop the long side to MAX_ASPECT, centred
        if w / h > MAX_ASPECT:
            nw = int(h * MAX_ASPECT)
            img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        elif h / w > MAX_ASPECT:
            nh = int(w * MAX_ASPECT)
            img = img.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
        w, h = img.size
        scale = SHORT_SIDE / min(w, h)
        if scale < 1:
            img = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
        dst.parent.mkdir(parents=True, exist_ok=True)
        tmp = dst.with_suffix(".tmp")
        img.save(tmp, "WEBP", quality=QUALITY, method=6)
        tmp.replace(dst)


def thumbnail_url(image_url: str, mirror_dir: Optional[Path] = None) -> Optional[str]:
    """
    Return a /static/thumbs/ URL for image_url, creating the thumbnail if needed.
    Returns None for external images or anything that can't be thumbnailed.
    mirror_dir: also copy the thumbnail into this directory (e.g. build/static/thumbs).
    """
    src = _source_path(image_url)
    if not src:
        return None
    rel = src.relative_to(settings.local_upload_path).with_suffix("").as_posix().replace("/", "_")
    ext = src.suffix.lower().lstrip(".")
    dst = THUMB_DIR / (f"{rel}.webp" if ext == "webp" else f"{rel}-{ext}.webp")
    try:
        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
            _render(src, dst)
        if mirror_dir is not None:
            mirrored = Path(mirror_dir) / dst.name
            if not mirrored.exists() or mirrored.stat().st_mtime < dst.stat().st_mtime:
                mirrored.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(dst, mirrored)
    except Exception as e:
        logger.warning(f"Thumbnail failed for {src.name}: {e}")
        return None
    return THUMB_URL_PREFIX + dst.name
