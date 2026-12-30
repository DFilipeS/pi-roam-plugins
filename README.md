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

In a session rooted at this checkout, ask the agent to reply with the following Markdown. The files in [examples/](examples/) demonstrate a comparison, a carousel, and a video. Blank lines separate the groups.

```md
![Light](examples/light.png) ![Dark](examples/dark.png)

![Dawn](examples/dawn.png) ![Day](examples/day.png) ![Dusk](examples/dusk.png) ![Night](examples/night.png)

![Lake](examples/lake.mp4)
```
