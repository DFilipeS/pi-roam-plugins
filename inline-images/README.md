# Inline Media

Show local images and videos in finished agent replies. Put Markdown images in a paragraph of their own, between blank lines. Captions are plain text. For example:

```md
![Walkthrough](demo.mp4)

![Before](before.png) ![After](<after changes.webm>)

![Step one](one.png) ![Step two](two.mov) ![Step three](three.png)
```

A pair stacks in narrow panes. Swipe or use the carousel buttons or arrow keys for three or more. Click images to enlarge. Agents get these formatting instructions automatically. Ordinary file chips, uploads, remote URLs, and tool outputs are unchanged.

Click the play button to start a video. MP4, WebM and MOV playback depends on the browser and codec. Native controls handle seeking, volume and fullscreen. Swipe across the center of the video to change slides; leaving the slide pauses playback. Pi Files provides a day-long streaming URL for seeking; reopen the conversation to refresh it if it expires.

Media are live files, not snapshots. The reader needs access through Pi Files on the conversation's machine. Use absolute Unix paths or paths relative to the conversation folder. Moving or deleting files can break older previews.

This plugin replaces `AnswerFoot` and keeps the built-in footer. Until Pi exposes a Markdown image slot, it matches rendered caption paragraphs in the transcript and inserts React portals beside them. If Pi changes its markup, check the selectors in `web.tsx`. Disable Inline Media to restore the stock rendering.
