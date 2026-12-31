# Inline Media

Show local images and videos in finished agent replies. Agents also get guidance on using Pi Roam’s built-in charts and diagrams. Click images to enlarge them. Swipe or use the carousel buttons or arrow keys to change slides.

## Examples

**Comparison** · Two images appear side by side in wide panes and stack in narrow ones.

<p>
  <img src="../examples/light.png" alt="Field notes in light mode" width="32%">
  <img src="../examples/dark.png" alt="Field notes in dark mode" width="32%">
</p>

**Carousel** · Pi Roam groups three or more images into a swipeable carousel. Here are all four slides.

<p>
  <img src="../examples/dawn.png" alt="Dawn" width="24%">
  <img src="../examples/day.png" alt="Day" width="24%">
  <img src="../examples/dusk.png" alt="Dusk" width="24%">
  <img src="../examples/night.png" alt="Night" width="24%">
</p>

**Video** · [Open the original MP4](../examples/lake.mp4) or watch the animated preview below.

[![Lake video preview](../examples/lake-preview.gif)](../examples/lake.mp4)

<details>
<summary>Copy the Markdown to try these examples in Pi Roam</summary>

With Inline Media installed, start a session in the repository root and ask the agent to reply with this Markdown. Keep the blank lines between groups.

```md
![Light](examples/light.png) ![Dark](examples/dark.png)

![Dawn](examples/dawn.png) ![Day](examples/day.png) ![Dusk](examples/dusk.png) ![Night](examples/night.png)

![Lake](examples/lake.mp4)
```

</details>

## Charts and diagrams

Pi Roam 1.12 already renders fenced `mermaid` blocks with [Pele](https://pele.run/). Inline Media tells agents when to use them; the rendering works even without this plugin. Try asking “Show these weekly orders as a bar chart” or “Diagram the shipping decision.”

````md
```mermaid
xychart
  title "Weekly orders"
  x-axis [Mon, Tue, Wed, Thu, Fri]
  y-axis "Orders" 0 --> 50
  bar [18, 32, 24, 45, 37]
```

```mermaid
flowchart LR
  A[Order] --> B{In stock?}
  B -->|Yes| C[Ship]
  B -->|No| D[Restock]
```
````

Diagrams adapt to the pane width. If Pele can’t draw a block, Pi Roam shows its source instead. See [Pele’s examples](https://pele.run/examples) for more chart types and syntax.

## Usage

Put Markdown images in a paragraph of their own, between blank lines. Use plain text for captions and wrap paths containing spaces in angle brackets, as in `![After](<after changes.webm>)`. Agents get these formatting instructions automatically. Ordinary file chips, uploads, remote URLs, and tool outputs are unchanged.

In the full-screen image viewer, use Download next to Close for the original file or a full-resolution PNG, JPEG or WebP (where supported). Conversions are local, still-frame exports. JPEG uses a white background for transparent areas. Choose Original for animation and metadata.

Click the play button to start a video. MP4, WebM and MOV playback depends on the browser and codec. Native controls handle seeking, volume and fullscreen. Swipe across the center of the video to change slides; leaving the slide pauses playback. Pi Files provides a day-long streaming URL for seeking; reopen the conversation to refresh it if it expires.

Media are live files, not snapshots. The reader needs access through Pi Files on the conversation's machine. Use absolute Unix paths or paths relative to the conversation folder. Moving or deleting files can break older previews.

## Implementation notes

This plugin replaces `AnswerFoot` and keeps the built-in footer. Until Pi exposes a Markdown image slot, it matches rendered caption paragraphs in the transcript and inserts React portals beside them. If Pi changes its markup, check the selectors in `web.tsx`. Disable Inline Media to restore the stock rendering.
