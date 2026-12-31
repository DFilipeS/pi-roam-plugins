import { defineFacet } from '@earendil-works/pi-roam/v1';
import { defineExtension, section } from '@earendil-works/pi-roam/v1/worker';
import { HarnessPlugins } from '@earendil-works/pi-roam/v1/worker/harness';
import { images } from './plugin.ts';

export default defineFacet((_host, self) => {
  self.contribute(HarnessPlugins, [defineExtension({
    name: images.id('inline'),
    sections: [
      section('inline_images', () =>
        'To show local screenshots, images or videos (MP4, WebM, MOV) in a final answer, use a standalone Markdown paragraph: ![Short caption](path.png) or ![Demo](demo.mp4). Use absolute or working-folder paths, wrapping paths with spaces in <...>. Group images and videos in the same paragraph separated by spaces: two display side by side, three or more as a carousel. Use plain captions. Only show media intended for the reader.'),
      section('inline_diagrams', () =>
        'When a visual would clarify an answer, use a fenced `mermaid` block. Pi Roam renders it inline with Pele. Use xychart for bars or lines, flowchart for decisions, and sequenceDiagram for interactions. Keep labels short, include units, and use only supplied or verified data unless explicitly illustrating an example.'),
    ],
  })]);
});
