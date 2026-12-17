# Pictures for the office

Drop a file here, then name it in `PHOTOS` in `stations.js` (at the root). Pictures show at the top of a prop's file when it opens, not on the prop. Nothing else needs changing — a slot with no file renders as a labelled
placeholder of exactly the same size, so adding a photograph never shifts the layout.

    export const PHOTOS = { binder: 'img/binder.jpg' };

| key | size (px) | file it opens in | what it should show |
|---|---|---|---|
| `binder` | 168 x 112 | DEXA report binder | a figure or plot from the bone density analysis |
| `diploma-1` | 120 x 90 | Education frame | UC San Diego — campus, or you at the campus |
| `diploma-2` | 120 x 90 | Education frame | Irvine Valley College |
| `board-1` | 128 x 96 | Coursework pinboard | coursework, a poster session, a lab |
| `board-2` | 128 x 96 | Coursework pinboard | same |
| `machine` | 150 x 104 | Models on the credenza | the finished Stick-Organizing or Marble-Separation machine |

Rules:
- Export at exactly 2x the listed size, then let the slot scale it down.
- No company or university logos. Handshake, Elpis Labs, Alma Serum and the UC San Diego
  marks are not yours to use. Your own photographs, or the placeholder.
- No faces other than your own without that person's say-so.
- Keep each file under about 150 KB. Every byte here is page weight.
