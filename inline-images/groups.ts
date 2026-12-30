export type Media = { path: string; caption: string };

export function isVideo(path: string) {
  return /\.(mp4|webm|mov)$/i.test(path);
}

// Only whole media paragraphs. Leave links, mixed prose and code examples to Pi.
export function groups(markdown: string): Media[][] {
  const result: Media[][] = [];
  let fence = '';
  const lines = markdown.split(/\r?\n/).map(line => {
    if (fence) {
      if (line.trim().startsWith(fence) && /^(`+|~+)$/.test(line.trim())) fence = '';
      return '';
    }
    fence = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1] ?? '';
    return fence ? '' : line;
  });
  for (const block of lines.join('\n').split(/\n[ \t]*\n/)) {
    if (/^( {4}|\t)/.test(block)) continue;
    const items: Media[] = [];
    const rest = block.replace(/!\[([^\[\]\n]*)\]\((?:<([^<>\n]+)>|([^\s()<>]+))\)/g,
      (_, caption, wrapped, bare) => {
        const path: string = wrapped ?? bare;
        if (/[:\\\x00-\x1f]/.test(path) || path.startsWith('//') || (!isVideo(path) && !/\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(path))) return 'skip';
        items.push({ path, caption });
        return '';
      });
    if (items.length && !rest.trim()) result.push(items);
  }
  return result;
}
