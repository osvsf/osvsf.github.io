# osvsf.github.io

Source of Osvaldo Soto's academic website, served by GitHub Pages at <https://osvsf.github.io>.
It is plain HTML, CSS and a little JavaScript: there is no build step, and any change pushed to
`main` is live within a few minutes.

| File | What it holds |
| --- | --- |
| `index.html` | The page: header, About (bio), Contact |
| `css/style.css` | Layout, fonts and colors (the colors are at the top) |
| `js/site.js` | Current-section highlight in the menu, email protection, era portraits, Research list |
| `data/papers.json` | Research entries; while the list is empty the page has no Research section |
| `img/portrait.jpg` | Main portrait, also the UC Santa Cruz one |
| `img/eras/` | Portraits from each era, shown when pointing at an institution in the bio |
| `img/favicon.svg` | Browser tab icon |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Common edits

**Bio.** Edit the paragraphs inside `<section id="about">` in `index.html`.

**Portrait.** Replace `img/portrait.jpg` with your photo, keeping the same file name. It is shown
as an upright oval: a 9:14 crop of about 630 × 980 pixels works best, with the head clear of the corners.
Other shapes are cropped automatically.

**Era portraits.** Pointing at an institution in the bio swaps the portrait for the one from that
era. This works only with a mouse; on phones and tablets the main portrait always stays. They are shown
in black and white automatically, so color photos are fine. The photos have the same 9:14 crop
and exactly these names:

| Institution | Photo |
| --- | --- |
| UC Santa Cruz | `img/portrait.jpg` (the main portrait, marked `data-era="main"`) |
| Global Poverty Research Lab | `img/eras/gprl.jpg` |
| ITAM | `img/eras/itam.jpg` |
| Ministry of Finance | `img/eras/ministry.jpg` |
| UNAM | `img/eras/unam.jpg` |

An institution without a photo simply does nothing. When editing the bio, keep the `data-era="..."`
part around each institution; to add another, put `<span data-era="name">` around its text and add
`img/eras/name.jpg`.

**Email.** The address is stored backwards and base64-encoded in the `data-e` attribute of the Contact
section, and `js/site.js` turns it into a normal link in the browser. To change it, run this in a
browser console and paste the result into `data-e`:

```js
btoa("new.address@ucsc.edu".split("").reverse().join(""))
```

Also update the reversed fallback text inside `<span class="reversed">` (the address written backwards),
which is what visitors without JavaScript see.

**Colors.** Change the variables at the top of `css/style.css`: `--link` (ITAM green), `--heading`
and `--name`.

## Adding a section

Only sections with content are on the page. To add one (for example Teaching), put a
`<section id="teaching" aria-labelledby="teaching-title">` with its `<h2 id="teaching-title">` in
`index.html`, and a matching `<li><a href="#teaching">Teaching</a></li>` in the menu at the top.

## Adding research

Add entries to `data/papers.json`. The Research section and its menu link appear on their own, between
About and Contact, once the list has at least one paper. Each entry goes in one of three groups, shown in this order:
`working` (Working Papers), `progress` (Work in Progress) and `published` (Publications).

```json
{
  "papers": [
    {
      "group": "working",
      "title": "Paper title",
      "url": "https://github.com/osvsf/my-paper/releases/latest/download/paper.pdf",
      "coauthors": [
        { "name": "Coauthor Name", "url": "https://coauthor.example.edu" }
      ],
      "year": "2027",
      "status": "Draft coming soon",
      "links": [
        { "label": "PDF", "url": "https://github.com/osvsf/my-paper/releases/latest/download/paper.pdf" },
        { "label": "Slides", "url": "https://github.com/osvsf/my-paper/releases/latest/download/slides.pdf" },
        { "label": "Code", "url": "https://github.com/osvsf/my-paper" }
      ],
      "abstract": "One paragraph abstract, shown behind an Abstract toggle.",
      "media": {
        "type": "video",
        "src": "https://osvsf.github.io/my-paper/figures/animation.mp4",
        "caption": "Optional figure or animation shown under the entry."
      }
    }
  ]
}
```

Only `title` is required; leave out any field you don't need. `venue` (journal name) is also
available for publications. `media.type` is `video` (MP4 or WebM) or `image` (PNG, JPG, GIF, SVG);
images can take an `alt` text.

## Linking files from other GitHub projects

Each research project keeps its own repository; this site only links to what those repositories
publish, so updating a paper never requires editing the site.

- **Manuscripts, appendices, slides:** attach the PDF to a GitHub Release in the project repository and
  link to `https://github.com/osvsf/<repo>/releases/latest/download/<file>.pdf`. The link always points
  to the newest release.
- **Animations, figures, interactive plots:** turn on GitHub Pages in the project repository (for
  example from a `docs/` folder) and link to `https://osvsf.github.io/<repo>/<path>`.
- **Code and replication packages:** link to the repository, or to its Zenodo DOI once archived.

These links only work for public repositories.
