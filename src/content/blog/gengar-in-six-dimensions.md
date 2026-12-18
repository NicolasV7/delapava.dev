---
title: "Gengar can switch groups without moving"
description: "Raise Gengar’s HP by one point, from 103 to 104. The highlighted cluster changes, but the ring on the plot stays put."
date: "2026-12-18"
tags: ["Machine learning"]
---

Open [Pokémon ML](/en/projects/#pokemon-ml), choose “Try the model” and leave Gengar selected. Its starting HP is 60. Move the HP slider to 103, then add one more point. If you have a keyboard, use the arrow keys to adjust the value one point at a time.

At 103 the model picks group 4. At 104 it picks group 2. Try 148 and you’ll get a third answer, group 3. Throughout the experiment, the ring stays in exactly the same place.

## What the plot sees

The plot has three axes. For Gengar, the coordinates are 65 attack, 60 defense and 110 speed. All three are still the same after you change HP. Rotating the plot only changes the angle you see them from.

The model gets six numbers. Here’s the pair of inputs on either side of the first change, in the order the model reads them.

```text
 HP   Atk  Def  SpA  SpD  Spe
103    65   60  130   75  110
104    65   60  130   75  110
```

## Where the boundary is

The [model](https://github.com/NicolasV7/pokemon-ml/tree/7a3f9286d40db272869e0cb451eec38e8d77b256/models) puts each stat on a common scale using its mean and standard deviation. It then finds the closest of five centers in that six-dimensional space.

With the other five values fixed, the nearest center changes between 103 and 104 HP. Change a second stat and the boundary can shift too.

Try resetting Gengar and increasing special attack from 167 to 168 instead. You’ll see the same switch from group 4 to group 2. That’s another direction the model can measure and the plot can’t show.
