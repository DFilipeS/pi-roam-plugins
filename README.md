# Pi Roam plugins

Four independent plugins for Pi Roam. Install only the ones you want.

| Plugin | What it adds |
| --- | --- |
| [Inline Media](inline-images/README.md) | Local images and videos in agent replies, with side-by-side comparisons and carousels. |
| [Iris](minimal/README.md) | A light and dark theme with violet accents and Figtree typography. |
| [Model Insights](model-insights/README.md) | Token speed in the composer footer. Click it for request timing details. |
| [Provider Icons](provider-icons/README.md) | Monochrome provider logos in the model picker. |

## Install from a local checkout

Each plugin declares Pi Roam `^1.12.0` as a peer dependency. With Pi Roam running, start at the repository root and choose a plugin folder, not the repository itself. For example:

```sh
cd inline-images
npm install --ignore-scripts
pi-roam plugin install "$PWD"
```

For the other plugins, use `minimal`, `model-insights`, or `provider-icons` in place of `inline-images`.

## Try Inline Media

**Comparison** · Two images appear side by side in wide panes and stack in narrow ones.

<p>
  <img src="examples/light.png" alt="Field notes in light mode" width="32%">
  <img src="examples/dark.png" alt="Field notes in dark mode" width="32%">
</p>

**Carousel** · Pi Roam groups three or more images into a swipeable carousel. Here are all four slides.

<p>
  <img src="examples/dawn.png" alt="Dawn" width="24%">
  <img src="examples/day.png" alt="Day" width="24%">
  <img src="examples/dusk.png" alt="Dusk" width="24%">
  <img src="examples/night.png" alt="Night" width="24%">
</p>

**Video** · [Open the original MP4](examples/lake.mp4) or watch the animated preview below.

[![Lake video preview](examples/lake-preview.gif)](examples/lake.mp4)

<details>
<summary>Copy the Markdown to try these examples in Pi Roam</summary>

With Inline Media installed, start a session in the repository root and ask the agent to reply with this Markdown. Keep the blank lines between groups.

```md
![Light](examples/light.png) ![Dark](examples/dark.png)

![Dawn](examples/dawn.png) ![Day](examples/day.png) ![Dusk](examples/dusk.png) ![Night](examples/night.png)

![Lake](examples/lake.mp4)
```

</details>
