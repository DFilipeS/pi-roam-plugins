import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { groups } from './groups.ts';

test('separate captioned groups between paragraphs', () => {
  const parsed = groups('Intro\n\n![One](</tmp/my shot.png>)\n\n![A](a.jpg) ![B](b.webp)\n\nMore\n\n![A](a.png)\n![B](b.png)\n![C](c.png)');
  assert.deepEqual(parsed.map(group => group.length), [1, 2, 3]);
  assert.deepEqual(parsed[0][0], {path: '/tmp/my shot.png', caption: 'One'});
});

test('ignore remote URLs, other content, and examples', () => {
  for (const block of ['![x](https://example.com/a.png)', '![x](//example.com/a.jpg)',
    '![x](file:///a.png)', '![x](a.svg)', '![x](a.png) and text', '`a.png`',
    '```md\n\n![x](a.png)\n\n```', '    ![x](a.png)']) assert.deepEqual(groups(block), []);
});

test('standalone, paired and mixed local videos only', () => {
  const parsed = groups('![Demo](demo.mp4)\n\n![A](a.webm) ![B](<b clip.MOV>)\n\n![A](a.jpg) ![B](b.MP4) ![C](c.png)');
  assert.deepEqual(parsed.map(group => group.map(item => item.path)), [['demo.mp4'], ['a.webm', 'b clip.MOV'], ['a.jpg', 'b.MP4', 'c.png']]);
  assert.deepEqual(groups('![x](https://example.com/a.mp4)\n\n![x](//example.com/b.mov)'), []);
});
