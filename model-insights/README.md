# Model Insights

Token speed and request timing in the composer footer.

- ≈ while streaming: rolling character-based estimate (4 characters/token).
- ≈ after completion: output less reported reasoning and image tokens, over the observed text interval, discounting the first batch by character share.
- No ≈: total output divided by full request time, including the initial wait. Used for history, tools and insufficient samples.

Click the speed for details. Timings are local to the mounted conversation, not stored. Narrow composers hide the figure.
