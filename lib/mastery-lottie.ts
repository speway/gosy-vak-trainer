// Lottie mutates shape data while loading. Give each playback its own copy.
export function masteryLottie() {
  const tangents = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  return {
    v: "5.12.2",
    fr: 30,
    ip: 0,
    op: 9,
    w: 48,
    h: 48,
    assets: [],
    layers: [
      {
        ty: 4,
        ind: 1,
        ip: 0,
        op: 9,
        st: 0,
        sr: 1,
        ks: {
          o: { k: 100 },
          r: { k: 0 },
          p: { k: [24, 24, 0] },
          a: { k: [0, 0, 0] },
          s: { k: [100, 100, 100] },
        },
        shapes: [
          { ty: "el", d: 1, p: { k: [0, 0] }, s: { k: [40, 40] } },
          {
            ty: "sh",
            ks: {
              k: {
                c: false,
                i: tangents,
                o: tangents,
                v: [
                  [-10, 0],
                  [-3, 7],
                  [11, -8],
                ],
              },
            },
          },
          { ty: "st", c: { k: [0.12, 0.43, 0.3, 1] }, o: { k: 100 }, w: { k: 3 }, lc: 2, lj: 2 },
          {
            ty: "tm",
            s: { k: 0 },
            o: { k: 0 },
            m: 1,
            e: {
              a: 1,
              k: [
                { t: 0, s: [0], e: [100], i: { x: [0.4], y: [1] }, o: { x: [0.2], y: [0] } },
                { t: 8, s: [100] },
              ],
            },
          },
        ],
      },
    ],
  };
}
