import { IconButton, ImageViewer, type ImageViewerItem } from '@earendil-works/elanor-react';
import { DownloadIcon, Menu } from '@earendil-works/pi-roam/v1/web';
import { useState } from 'react';
import css from './gallery.module.css';

const formats = [
  { label: 'PNG', type: 'image/png', extension: 'png' },
  { label: 'JPEG', type: 'image/jpeg', extension: 'jpg' },
  { label: 'WebP', type: 'image/webp', extension: 'webp' },
] as const;
type Format = typeof formats[number];

function save(url: string, name: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
}

async function convert(src: string, format: Format) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (format.type === 'image/jpeg') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(image, 0, 0);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, format.type, 0.94));
    // Unsupported encoders can silently return PNG instead.
    return blob?.type === format.type ? blob : null;
  } finally {
    canvas.width = canvas.height = 0;
  }
}

export function DownloadImage() {
  const { picture } = ImageViewer.usePicture<ImageViewerItem>();
  const name = picture.filename || 'image';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [webp] = useState(() => {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 1;
    return probe.toDataURL('image/webp').startsWith('data:image/webp');
  });

  async function download(format?: Format) {
    setError('');
    if (!format) return save(picture.src, name);
    setBusy(true);
    try {
      const blob = await convert(picture.src, format);
      if (!blob) throw new Error('Encoding failed');
      const url = URL.createObjectURL(blob);
      save(url, `${name.replace(/\.[^.]+$/, '') || 'image'}.${format.extension}`);
      // Some browsers start reading after the click handler returns.
      setTimeout(() => URL.revokeObjectURL(url), 40000);
    } catch {
      setError(`Could not export ${format.label}. Try Original.`);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Menu.Root>
      <Menu.Trigger render={<IconButton aria-label="Download image" title="Download image" disabled={busy}/>}>
        <DownloadIcon/>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={6}>
          <Menu.Popup aria-label="Download image as">
            <Menu.Item onClick={() => void download()}>Original</Menu.Item>
            <Menu.Separator/>
            {formats.map(format => (webp || format.extension !== 'webp') &&
              <Menu.Item key={format.type} onClick={() => void download(format)}>{format.label}</Menu.Item>)}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
    {error && <span role="alert" className={css.exportError}>{error}</span>}
  </>;
}
