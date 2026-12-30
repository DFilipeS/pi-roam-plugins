import { defineFacet, type SessionId, withAbortSignal } from '@earendil-works/pi-roam/v1';
import { Files } from '@earendil-works/pi-roam/v1/files';
import type { ConversationKey } from '@earendil-works/pi-roam/v1/harness';
import { Components, componentOf, type PlainAccess, useAction, useHeld } from '@earendil-works/pi-roam/v1/web';
import { useConversationLocation } from '@earendil-works/pi-roam/v1/web/sessions';
import { AnswerFoot, type AnswerFootProps } from '@earendil-works/pi-roam/v1/web/transcript';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gallery, type Slide } from './gallery.tsx';
import { groups, isVideo, type Media } from './groups.ts';

type Target = { slot: HTMLElement; items: Media[] };
type Placement = { session: SessionId; conversation: ConversationKey; targets: Target[] };

// AnswerFoot is the finished-answer extension point. Pi renders local Markdown
// images as caption text. Only replace matching paragraphs, never the prose.
function Foot(props: AnswerFootProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [placement, setPlacement] = useState<Placement>();
  const { markdown } = props.answer;
  useLayoutEffect(() => {
    const article = anchor.current?.closest('[data-transcript-answer]');
    const frame = article?.closest<HTMLElement>('[data-coding-session],[data-transcript-session]');
    const session = (frame?.dataset.codingSession ?? frame?.dataset.transcriptSession) as SessionId;
    const conversation = article?.closest<HTMLElement>('[data-transcript]')?.dataset.transcript as ConversationKey;
    if (!article || !session || !conversation) return;
    const paragraphs = [...article.querySelectorAll<HTMLElement>('[data-transcript-markdown] p')]
      .filter(p => !p.querySelector('a,code,button'));
    const targets: Target[] = [];
    const blocks = groups(markdown);
    const labels = blocks.map(items => items.map(p => p.caption).join('').replace(/\s/g, ''));
    for (const [index, items] of blocks.entries()) {
      const label = labels[index];
      const matches = paragraphs.filter(p => p.textContent?.replace(/\s/g, '') === label);
      // A caption that also occurs as prose is ambiguous. Never hide that prose.
      if (matches.length !== labels.filter(value => value === label).length) continue;
      const occurrence = labels.slice(0, index).filter(value => value === label).length;
      const slot = document.createElement('div');
      matches[occurrence].after(slot);
      targets.push({ slot, items });
    }
    setPlacement({session, conversation, targets});
    return () => { for (const {slot} of targets) slot.remove(); };
  }, [markdown]);
  return <>
    <span hidden ref={anchor}/>
    {placement?.targets.length ? <Placed {...placement}/> : null}
    <props.BuiltIn {...props}/>
  </>;
}

function Placed({session, conversation, targets}: Placement) {
  const location = useConversationLocation(session, conversation);
  const chosen = location.kind === 'ready' ? location.chosen : null;
  const hold = useHeld(Files, chosen ? {workspace: session, machine: chosen.machine} : undefined, [] as const);
  if (!chosen || hold.kind !== 'ready') return null;
  return targets.map((target, i) => createPortal(
    <Loaded {...target} files={hold.held.plain} folder={chosen.folder}/>, target.slot, String(i)));
}

function Loaded({slot, items, files, folder}: Target & {files: PlainAccess<typeof Files>; folder: string}) {
  const [slides, setSlides] = useState<Slide[]>(items);
  const ask = useEffectEvent(useAction().overlap);
  useLayoutEffect(() => {
    const original = slot.previousElementSibling as HTMLElement;
    const display = original.style.display;
    original.style.display = 'none';
    return () => { original.style.display = display; };
  }, [slot]);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const urls: string[] = [];
    setSlides(items);
    items.forEach((item, index) => {
      const path = item.path.startsWith('/') ? item.path : `${folder.replace(/\/$/, '')}/${item.path}`;
      void ask(async context => {
        // Pi's video viewer uses a day-long URL for repeated range requests.
        const video = isVideo(path);
        const {url} = await files.download({path, lasts: video ? 'day' : 'once'}, withAbortSignal(signal, context));
        if (video) return {video: url};
        const response = await fetch(url, {signal});
        if (!response.ok) return null;
        const blob = await response.blob();
        if (signal.aborted || blob.type === 'image/svg+xml') return null;
        const src = URL.createObjectURL(blob);
        urls.push(src);
        const img = new Image();
        img.src = src;
        await img.decode();
        return {picture: {src, width: img.naturalWidth, height: img.naturalHeight, alt: item.caption, filename: path.split('/').pop()!}};
      }).then(result => {
        if (signal.aborted) return;
        const media = result.kind === 'done' ? result.value : null;
        setSlides(prev => prev.map((s, i) => index === i ? {...s, ...media, failed: !media} : s));
      });
    });
    return () => { controller.abort(); urls.forEach(url => URL.revokeObjectURL(url)); };
  }, [items, files, folder]);
  return <Gallery slides={slides}/>;
}

export default defineFacet((_host, self) => {
  self.contribute(Components, [componentOf(AnswerFoot, Foot, {replaces:true})]);
});
