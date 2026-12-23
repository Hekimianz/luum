# LUUM assets

The owner supplied the v3 identity in `assets/`. The app imports the horizontal SVG directly. `src/app/icon.svg` is an unchanged copy of `assets/favicon.svg`. See `assets/LEEME.txt` for the original notes.

The owner confirmed that LUUM comes from the Yucatec Maya word *lu’um*, meaning “earth” or “soil” ([linguistic reference, p. 58](https://catedraalonso-ciesas.udg.mx/sites/default/files/2023_-_u_tookchajal_u_lu_umil.pdf#page=58)). The homepage name story uses the approved `assets/logo-symbol.svg` unchanged. Keep the word in Yucatec Maya distinct from the brand spelling.

The built-in image generation tool created `src/app/agave.webp` as an editorial concept for the prelaunch page. It is no longer displayed. The original was checked at full size and encoded as WebP. No product or manufacturing claims are associated with it.

## Displaying storefront photographs

The root study, studio scenes, Raíz detail and 12 catalog inputs were exported again from the original PNGs with Sharp, WebP quality 96 and smart subsampling. Keep these pre-encoded local files out of the Next.js image optimizer. Local catalog derivatives load at native resolution, while remote product photos retain their responsive delivery.

The storefront spans up to 2440 CSS pixels. At that width the product list fits the 1122 px originals even on hover, and each half of a two-column layout fits the 1254 px studies. Check both axes of object-cover crops at 3840 × 2160 and 100% scale. Browser zoom and higher device pixel ratios can still exceed the native source dimensions.

### Homepage cover

OpenAI ImageGen used the Espiral and Pliegues catalog covers and the matching plaster wall as references for a fresh still life. Both current assets are WebP exports at quality 96 with smart subsampling.

- `hero-daylight.webp` (exec-e77df926-b6c4-43ec-a3c5-bbd152348224) shows the two empty concept planters on limestone steps in soft window light. The 1374 × 1145 photograph keeps the original lighting, color and texture of the generated scene. The same image appears beside the headline on desktop and below it on mobile. Keep color filters off the photo and its ancestors. Compare it visually with the Espiral and Pliegues cards under the same display settings.
- `hero-wall.webp` (exec-b0a9ed5f-1b44-447f-9bb0-2be958a8288c) supplies the 1254 × 1254 plaster background behind the headline. Only the wall uses 72% saturation and 94% contrast. A narrow CSS mask blends the empty edge of the photograph with the background.

## Shop cover and color studies

The owner confirmed that each design can be made in all four PLA colors. On December 22, 2026 the built-in image generation tool produced ten new concepts. All were inspected at full size and encoded with Sharp at WebP quality 96 under `src/components/storefront/images/`.

- `studio-trio.webp` uses the three original studies as references for the shop cover. The scene shows Pliegues, Espiral and Anillos on an oak console beside a window. It is a conceptual interior with natural lighting.
- Each of the three original study images below served as the edit target for its other three colors. The edits requested a change only to the filament, preserving the silhouette, rib pattern, framing, light and background. Filenames use the study stem followed by the material ID. The initial color retains the original filename.

The source filament screenshots were unavailable. The edits use the approved names and estimated swatches from `materials.ts`. Small differences in shading and texture can remain across generated variants. Check each combination against real prints and replace or verify these images before launch.

### Planted trio for the shop

`src/components/storefront/images/studio-trio-planted.webp` is a conceptual edit of `studio-trio.webp` for the made-to-order section of `/tienda`. The built-in OpenAI ImageGen tool added plants (exec-c55b72b1-22e5-4740-881a-f3e7047e589c) and corrected the foliage shadows in a second pass (exec-63bf9600-5418-4dc9-a6c4-1289a57eb099). Exported at 1774 × 887, WebP quality 96. Plants are for styling only. Verify the depicted designs and finishes against physical prints before launch.

<details>
<summary>Image generation prompt</summary>

Edit the provided wide photo. Keep the three planters, matte colors, fine print lines, wood table, plaster wall, side window, light direction and composition exactly as photographed. Each pot now has a different real, well-established little houseplant growing in dark potting mix. Make the plants look completely ordinary and alive, like a candid photo of an architect's apartment in Mexico City. Understated, artful, botanically accurate and extremely lifelike. Soft side window daylight, muted olive and forest greens, dusty natural leaf textures, irregular veins, slight browning at a couple of tips. Documentary photography, subtle optical softness with the focal plane on the pots. Let the back leaves fade a bit out of focus. Little areas of broken shadow cast by leaves on the fronts of the pots.
Left: modest little cluster of heartleaf philodendron, uneven heart shaped leaves, one droops just over the rim to the left. Middle: a healthy small bushy peperomia, loose asymmetrical branching, individual oval leaves casually overlapping in irregular groups, a few turned almost edge on and some smaller pale new leaves. Right: a low tuft of delicate real Boston fern, several different length feathery fronds flopping and crossing in a naturally messy way, leaning gently toward the right, some partially hidden. No curls. Keep them all compact, elegant and simple. Keep some open space between the plants. The entire cluster of subjects should fit comfortably inside the picture with visible space at both sides and above. All three planters remain fully recognizable, including their bases. Preserve 2:1 crop. Avoid artificial rim light, outlined edges on the leaves, uniform color, repetition, perfect symmetry, retouching, saturation, HDR, plastic or CGI appearance, extra objects or text.

</details>

<details>
<summary>Shadow correction prompt</summary>

Precise photographic retouch of image 1. Correct ONLY the physically wrong foliage shadows on the outside surfaces of the three planters. Preserve the photograph and plants exactly. Daylight comes from the broad upper left window, slanting down toward the right and slightly away from the viewer. Almost all the foliage therefore projects onto soil and behind the pots. Remove the distracting dark leafy stencil shapes currently stamped on the pot fronts. Replace with restrained, soft, spatially correct penumbras only where a real overhanging leaf is close to the surface. Specifically: on the left brown pot the single low drooping heart-shaped leaf at far left makes a soft small tapered shadow immediately to its right along the edge of that pot; clean uninterrupted vertical flutes elsewhere. On the center pale sand pot ALL the foliage is well back from the bulging front surface. Remove every leaf-shaped shadow on the outside, restore continuous natural light and unbroken modeled light and shade following every spiral ridge all the way to the rim, shading inside the opening under the leaves. On the navy planter remove the repeated detached broad leaf shadows across all three rings. Only a faint fine, feathery contact shadow immediately to the right of the actual little fern frond touching the top ring. Keep the other two lower rings clean with continuous modeled shading. Preserve the natural three-dimensional form shading, creases, fine matte print lines and the cast shadows of the pots onto the wood on their right. No additional shadows or marks. Keep exactly the original plants including every leaf shape, size, position and imperfections. Preserve original matte colors, shapes, scale, wall, light from window, oak table, 2:1 wide framing and composition. Professional realistic natural photograph without filters, color grading, stylization, text or extra objects.

</details>

### Keeping the catalog colors consistent

Keep the 12 input WebPs unchanged. Run `npm run colors:generate` to rebuild the lossless derivatives in `src/components/storefront/images/tones/` after changing the estimated swatches. The shop, homepage gallery and quick views share these lossless files.

`scripts/catalog-colors.mjs` uses a separate inset mask for each silhouette. Edges feather inward to protect the studio background and cast shadows. The script measures the same front-facing rectangle on each study, normalizes light and shade, and aligns the average RGB channels to 90% of the swatch to leave room for highlights. This is an editorial approximation for these specific images. New poses, dimensions or models need new masks and a review of the measurement region.

Arena uses individually traced contours with a narrow transition along the sides and a softer transition at the base. A wide inset would leave a dark border of uncorrected material. Espiral also uses the warmth of the original filament to distinguish the outermost pixels from the backdrop.

After matching the base color, Arena alone uses a soft highlight curve above the 90% midtone anchor. Brighter areas approach the swatch's channel proportions to keep sunlit ridges beige. The check verifies the shadows against the base grade and limits the front face's 90th percentile brightness to 107% of the swatch brightness.

`npm run colors:check` decodes the saved derivatives and checks for color drift, stale files and any changed pixels outside each mask. It also checks pairs of points immediately inside and outside each Arena silhouette. Compare all three shapes side by side under each color filter before accepting changes. Review the edges at full resolution. The cover and other editorial scenes retain their own lighting.

## Original agave prompt

Portrait 4:5 full bleed editorial botanical photograph for an independent Mexico City design studio. Intimate, beautifully composed close up of a mature Mexican Agave attenuata rosette, looking obliquely down into its heart. Broad fleshy lance-shaped leaves flow in a sculptural spiral, overlapping with long sweeping curves and a few gracefully curling tapered tips, occupying the entire frame and extending beyond every border. Heart near center. Raking late afternoon sunlight touches luminous pale celadon and sage leaf edges, deep forest and olive green shadows, softly powdery matte bloom, subtle fine parallel veins, tiny natural marks, rich tactile detail. Strong dynamic interplay of angled light and shadows. Naturalistic fine art medium format color film photograph, contemplative, exquisite and slightly grainy, high contrast with depth, true color. No background visible, no text, logos, graphics, flowers, water droplets, pots or objects, no rendering or illustration.

## Material references

The owner-approved names and estimated swatches in `src/features/catalog/materials.ts` follow AGENTS.md. IMG_3507.jpeg through IMG_3510.jpeg were absent from the supplied folder. Keep them in `docs/design/references/` when available and check the swatches against neutral-lit prints before launch.

## Name story

The built-in image generation tool created `src/components/storefront/images/roots.webp` as an editorial illustration of the name's meaning. It depicts no specific location. The original was inspected at full resolution and encoded as WebP using Sharp at quality 96.

### Generation prompt

Use case: photorealistic-natural. Create one high-end fine art editorial photograph, square composition, for an independent Mexican design studio, the subject is EARTH AND ROOTS. A close, intimate ground-level detail of a mature Mexican fig tree on a gently sloping bank of warm earthy umber soil. The pale warm grey-brown sculptural buttress roots emerge from the bottom of a single tree trunk in the upper right third, sweep in elegant, sinuous, branching curves over and into the earth toward the lower left foreground. They merge naturally into the earth, gently ridged smooth bark, real delicate lichen and scuffs, exquisite earthy tones and grains of soil. Light from the left filters between branches overhead, broad pools of morning sunlight catching the ridges, rich deep shadows defining the sculptural interlocking shapes. Traces of olive green out-of-focus foliage in just the distant upper left edge. Restrained, timeless, striking abstract composition with a strong focal point in the center. A quiet sense of scale. Beautiful tactile analog medium format photography of the natural world, neutral palette, shot with a 65mm lens, realistic depth of field, organic imperfections. Entire frame filled with real tree base, roots and warm dark earth, tightly framed, no sky, no wide landscape, no humans, no buildings, no props, no typography, no logo. Avoid jungle clutter, dense tangles of roots, fantasy, CGI, oversaturation, sepia filters, dramatic haze.

## Homepage studies

The built-in image generation tool created six editorial concepts, inspected at full size and initially encoded as WebP using Sharp at quality 91. The original `hero.webp` and `mobile.webp` covers are retained as references. The three studies appear on the homepage and in the shop preview with descriptive working titles. They have no SKUs, pricing or associated inventory. The close-up illustrates layer texture. All images, geometry and color interpretations are provisional. Verify against printed prototypes and replace with approved photography before selling.

The reference for the portrait cover and the three gallery shots was the generated landscape cover. No reference image was used for the landscape cover or the macro. The prompts record visual direction only. Dimensions and print settings mentioned in prompts are not product specifications.

### `src/components/storefront/images/hero.webp`

Use case: photorealistic-natural. Create a single wide 2:1 horizontal panoramic photograph, high resolution 2048x1024, for a contemporary Mexican planter design studio campaign. A striking architectural still life in slanting sunlight, quiet luxury art direction photographed on medium format film. Two meticulously designed EMPTY sculptural matte PLA FDM printed plant pots grouped together on the RIGHT side of the frame in front of a pale warm ivory lime plaster wall, arranged on broad stepped rectangular light natural travertine plinths, in a minimal sunlit Mexico City courtyard. Larger hero planter at x=69%, on the higher block just behind: a generously rounded squat globe with a wide level open mouth, its entire surface formed of many prominent deep pillowy vertical ribs gently twisting diagonally from base to rim like a shell, creamy sandy light beige ELEGOO Matte PLA Arena #D9C5AA. In the foreground at x=84%, second smaller and lower earth brown Raíz #795747 planter with a distinctive wide short undulating scalloped cylinder silhouette of eight broad vertical lobes, a wide open top. From slightly above rim level showing some interior shadow and credible thin, sturdy rims, convincing, fine horizontal FDM striations on both matte planters. Each feels very tactile. The beige pot is the star, width about 30% of the frame. Keep entire silhouettes between 15% and 85% height. The LEFT 45 percent is quiet bright, lightly textured blank warm ivory plaster, calm negative space for future dark type. Subtle diagonal shadow of an unseen branch at upper right edge across wall only. Sunlight from upper left sculpts the ribs with long crisp shadows to the right, a strong play of light and shade. Neutral white balance, real material, slight grain. No plants or leaves visible, no flowers, no props, no people, no text or lettering, no logos, no graphics. Avoid CGI gloss, ceramic, stone pots, busy background.

### `src/components/storefront/images/mobile.webp`

Use case: precise-object-edit. Recompose this exact still life for a tall mobile cover photograph with aspect ratio 9:16. Preserve the two identical empty planters from the supplied image with their precise colors and proportions, edges, texture, light and travertine plinths. Frame both complete pots together in the BOTTOM HALF of the vertical photo, beige planter on left, brown on right. Fill top 50% of image with empty softly lit pale ivory plaster wall, with just a subtle blurred shadow of a branch at the top right edge, clear negative space for future dark typography. The top rim of the beige pot should start halfway down the canvas. Keep both pots fully visible, standing on the stepped stone blocks. Photoreal editorial photography. No text, no graphics, no additional objects.

### `src/components/storefront/images/spiral.webp`

Use case: product-mockup. Create a single portrait 4:5 studio product photograph in an independent Mexican design studio's lookbook. Use the input photo as product design reference. Isolate the large sandy beige Arena #D9C5AA twisted rib planter at the back from the input photo. Precisely match the same rounded squat geometry, proportions and count of curving ribs, flat circular mouth, same material and color. Remove brown planter and stone blocks. Show the complete unplanted object alone, centered width 72% of photo with generous breathing room above and below. Slightly elevated camera angle looking down 18 degrees seeing a partial view into the opening. Fine precise horizontal layer lines of matte FDM 3D printed PLA, finely textured, light absorbing. Bare warm light gray seamless studio paper floor curving into matching backdrop, no horizon. Directional soft sunlight from upper left, beautiful distinct shadow on ground to right, neutral white balance, editorial tangible material realism, 80mm Hasselblad. No other objects, no props or plinth, no text, no labels, no plants, no watermark, no shiny surfaces, no ceramic or CGI.

### `src/components/storefront/images/folds.webp`

Use case: product-mockup. Create a single portrait 4:5 studio product photograph in an independent Mexican design studio's lookbook. Use the input photo as product design reference. Isolate the smaller warm earthy brown Raíz #795747 scalloped pot at the front right from the input photo. Precisely match that low cylindrical pot, identical proportions, number of vertical lobes and undulating rim, material and color. Remove the beige planter and stone blocks. Show the complete unplanted object alone, centered width 72% of photo with generous breathing room above and below. Slightly elevated camera angle looking down 18 degrees seeing a partial view into the opening. Fine precise horizontal layer lines of matte FDM 3D printed PLA, finely textured, light absorbing. Bare warm light gray seamless studio paper floor curving into matching backdrop, no horizon. Directional soft sunlight from upper left, beautiful distinct shadow on ground to right, neutral white balance, editorial tangible material realism, 80mm Hasselblad. No other objects, no props or plinth, no text, no labels, no plants, no watermark, no shiny surfaces, no ceramic or CGI.

### `src/components/storefront/images/rings.webp`

Use case: product-mockup. Create a single portrait 4:5 studio product photograph in an independent Mexican design studio's lookbook. Use the input photo as product design reference. Create a NEW third design with the same matte PLA material as the reference. A wide low empty planter in deep muted navy blue Cenote #31405E. A sculptural modern design formed by three horizontal softly rounded stout rings growing slightly wider upwards like a ripple, fused into a continuous wall. Wide open mouth, flat base, plausible thin sturdy rim. Width to height ratio about 1.55. Only one object, the navy blue planter, remove both original pots and stone blocks. Show the complete unplanted object alone, centered width 72% of photo with generous breathing room above and below. Slightly elevated camera angle looking down 18 degrees seeing a partial view into the opening. Fine precise horizontal layer lines of matte FDM 3D printed PLA, finely textured, light absorbing. Bare warm light gray seamless studio paper floor curving into matching backdrop, no horizon. Directional soft sunlight from upper left, beautiful distinct shadow on ground to right, neutral white balance, editorial tangible material realism, 80mm Hasselblad. No other objects, no props or plinth, no text, no labels, no plants, no watermark, no shiny surfaces, no ceramic or CGI.

### Homepage color selector

OpenAI ImageGen created the conceptual Espiral close-up in `src/components/storefront/images/spiral-palette.webp` (exec-39d3be8a-35d8-45d7-b305-31a868340d0c). The reference was the Arena catalog image. The brief requested a tightly framed rim, spiral flutes and resolved matte PLA layers in soft side light. The source is a lossless WebP at 1254 × 1254.

`npm run colors:generate` invokes `scripts/palette-colors.mjs` to trace the shoulders and rim and apply the four filament swatches to the same source. The edge detection and exposure constants are specific to this photograph. Inspect the rim in Obsidiana after any source change. The four `tones/palette-*.webp` files use quality 96 and smart subsampling. The selector serves them at native resolution to avoid another lossy encoding step. `npm run colors:check` verifies the exports.

### Archived shop detail studies

OpenAI ImageGen created three conceptual portrait macros from the matching full planter studies. Each brief specified an edge-to-edge view of the exterior under raking daylight, with horizontal matte PLA layers. Validate these studies against physical prints before launch.

| Source in `src/components/storefront/images/` | Reference and relief | ImageGen output |
| --- | --- | --- |
| `spiral-macro.png` | Espiral in Arena, diagonal flutes | exec-b2011e99-4fa3-4411-a519-faa3407b581b |
| `folds-macro.png` | Pliegues in Raíz, vertical lobes | exec-3db33540-129e-4905-92f2-0fd0aa34afc0 |
| `rings-macro.png` | Anillos in Cenote, stacked rolls | exec-072a0a0a-5293-4a86-8b96-c2f6145a91c7 |

The 941 × 1672 grayscale masters are retained for reference. Each shop card displays only the first product image by position for its selected color.

### `src/components/storefront/images/tones/detail-earth-brown.webp`

A new conceptual macro generated with OpenAI ImageGen (exec-76ea0281-6f73-4640-9cef-75a8b3e03123). The brief called for a full-frame square study of matte Raíz PLA, rounded diagonal flutes, fine horizontal FDM layers and soft raking window light. To match the Raíz midtones, the export mixes 25% red into green and blue. Exported at native 1254 × 1254 as WebP with quality 96 and smart subsampling. The homepage serves this file directly to preserve the fine lines. The catalog color script leaves this separate editorial image untouched.

### `src/components/storefront/images/detail.webp`

Use case: photorealistic-natural. A single square extreme macro detail photograph for a luxury Mexican design studio editorial about tactile material. Full bleed tightly cropped abstract detail of the curved exterior wall of a neutral near-black Obsidiana #202023 matte PLA FDM printed planter, with deep sculptural undulating flutes like elegant folded fabric sweeping diagonally. Close enough to make out the beautiful, fine, regular, tightly stacked individual horizontal striations of 0.2mm FDM print layers following the surface. Shot with raking daylight from upper left, sculpting the soft charcoal highlights against deep black shadows, very tactile realistic 100mm macro lens material study with sharp focal plane in center. Planter surface fills entire image, edges out of frame, no rim, no base, no background, no plant or other objects, no text, no illustration, no render. Avoid gloss or coarse grain.

### `src/components/storefront/images/studio-sketch.webp`

OpenAI ImageGen conceptual still life (exec-cb49a80c-95ed-4a88-90c6-9942ebca3677), using the Raíz Espiral study as the design reference. An empty spiral planter on a drawing table by a window, with pencil sketches and a sprig. This staged illustration of the design process is not documentary evidence of a physical prototype or workshop. WebP at native resolution, quality 96.

### `src/components/storefront/images/studio-peperomia.webp`

OpenAI ImageGen concept (exec-d7d08d29-2503-45db-8637-cab5473f087f) for “Capa por capa”. The edit uses `studio-sketch.webp` as its reference, retaining Espiral in Raíz and the window light, clearing the drawing materials and adding a peperomia. The plant is for styling only. Verify the planter against the physical prototype before launch. WebP at native 1254 × 1254, quality 96.

## Product detail studies

The built-in OpenAI ImageGen tool used the matching `tones/{spiral,folds,rings}.webp` as the design reference. The six concept images in `src/components/storefront/images/details/` are native 1254 × 1254 WebP exports at quality 96. The texture and interior photographs illustrate the original finish only. Verify geometry, texture and color against real prints before launch. Plants are for styling only.

<details>
<summary>spiral-texture.webp (exec-62d7fd00-49b4-43ba-8beb-1e6513488cb8)</summary>

Create one new square editorial product photograph for an independent design studio in Mexico City. The only image is a strict product reference. Reproduce its exact shape, wall, proportions, number and direction of ridges and matte filament color. Warm sandy beige Arena #D9C5AA round wide Espiral with curving spiral ribs. Tactile detail shot. Entirely NEW camera angle, tightly framed oblique overhead macro photograph at 50 degrees looking down at one side of the rim. Let just a section of the near rim and upper outside wall fill the frame edge-to-edge. Show the interior beyond the curving rim in softer focus at the top. Raking diffuse daylight caressing the outside relief, delicate, realistic fine horizontal striations of FDM printing in crisp focus on the foreground surface. Abstract architectural composition. Empty planter. No other objects. High fidelity unretouched photography, neutral color balance. No typography, logos, marks, props beyond those specified, no CGI, gloss, pottery, oversaturation or artificial sharpening.

</details>

<details>
<summary>spiral-interior.webp (exec-9bb0b093-4f8e-44d8-b30d-a8eac70de8d2)</summary>

Create one new square editorial product photograph for an independent design studio in Mexico City. The only image is a strict product reference. Reproduce its exact shape, wall, proportions, number and direction of ridges and matte filament color. Warm sandy beige Arena #D9C5AA round wide Espiral with curving spiral ribs. Calm realistic lifestyle photograph on location. Show this one planter in full centered at about 56% of the image width. On a pale travertine side table in a light filled reading nook with a glimpse of natural linen upholstery and the warm wood arm of a chair softly out of focus behind. A small loose cluster of heartleaf philodendron grows in soil inside the pot. Crisp subtle horizontal FDM print texture. Window light from the upper left, soft cast shadows to the right. Dark potting soil, organic foliage with natural imperfections, muted greens, varied veins, imperfect leaves, believable botanical growth, no artificial shadow patterns on pot. Leave generous breathing room around all foliage and planter, all edges visible. Understated interiors magazine, quiet asymmetry. High fidelity unretouched photography, neutral color balance. No typography, logos, marks, props beyond those specified, no CGI, gloss, pottery, oversaturation or artificial sharpening.

</details>

<details>
<summary>folds-texture.webp (exec-43c5c134-77a7-4c25-aeec-e06c0b05efa7)</summary>

Create one new square editorial product photograph for an independent design studio in Mexico City. The only image is a strict product reference. Reproduce its exact shape, wall, proportions, number and direction of ridges and matte filament color. Muted earthy brown Raíz #795747 Pliegues scalloped cylinder with softly fluted sides, flower-shaped mouth. Tactile detail shot. Entirely NEW camera angle, tightly framed oblique overhead macro photograph at 50 degrees looking down at one side of the rim. Let just a section of the near rim and upper outside wall fill the frame edge-to-edge. Show the interior beyond the curving rim in softer focus at the top. Raking diffuse daylight caressing the outside relief, delicate, realistic fine horizontal striations of FDM printing in crisp focus on the foreground surface. Abstract architectural composition. Empty planter. No other objects. High fidelity unretouched photography, neutral color balance. No typography, logos, marks, props beyond those specified, no CGI, gloss, pottery, oversaturation or artificial sharpening.

</details>

<details>
<summary>folds-interior.webp (exec-d14baae8-08ae-4fac-8a7b-3c33905acd5b)</summary>

Create one new square editorial product photograph for an independent design studio in Mexico City. The only image is a strict product reference. Reproduce its exact shape, wall, proportions, number and direction of ridges and matte filament color. Muted earthy brown Raíz #795747 Pliegues scalloped cylinder with softly fluted sides, flower-shaped mouth. Calm realistic lifestyle photograph on location. Show this one planter in full centered at about 56% of the image width. On a thick floating golden oak shelf in an airy light plaster alcove, two linen-bound closed art books with page edges toward us just entering frame from the side. Growing inside the planter, a compact Peperomia obtusifolia with small overlapping oval leaves. Crisp subtle horizontal FDM print texture. Window light from the upper left, soft cast shadows to the right. Dark potting soil, organic foliage with natural imperfections, muted greens, varied veins, imperfect leaves, believable botanical growth, no artificial shadow patterns on pot. Leave generous breathing room around all foliage and planter, all edges visible. Understated interiors magazine, quiet asymmetry. High fidelity unretouched photography, neutral color balance. No typography, logos, marks, props beyond those specified, no CGI, gloss, pottery, oversaturation or artificial sharpening.

</details>

<details>
<summary>rings-texture.webp (exec-43c09bf7-f5ab-4c1f-ac3b-7e57de804ef9)</summary>

Create one new square editorial product photograph for an independent design studio in Mexico City. The only image is a strict product reference. Reproduce its exact shape, wall, proportions, number and direction of ridges and matte filament color. Deep muted navy Cenote #31405E Anillos, very wide and low, exactly three horizontally stacked rounded rings. Tactile detail shot. Entirely NEW camera angle, tightly framed oblique overhead macro photograph at 50 degrees looking down at one side of the rim. Let just a section of the near rim and upper outside wall fill the frame edge-to-edge. Show the interior beyond the curving rim in softer focus at the top. Raking diffuse daylight caressing the outside relief, delicate, realistic fine horizontal striations of FDM printing in crisp focus on the foreground surface. Abstract architectural composition. Empty planter. No other objects. High fidelity unretouched photography, neutral color balance. No typography, logos, marks, props beyond those specified, no CGI, gloss, pottery, oversaturation or artificial sharpening.

</details>

<details>
<summary>rings-interior.webp (exec-54514af6-afe6-4340-b570-a2e5e4340be4)</summary>

Create one new square editorial product photograph for an independent design studio in Mexico City. The only image is a strict product reference. Reproduce its exact shape, wall, proportions, number and direction of ridges and matte filament color. Deep muted navy Cenote #31405E Anillos, very wide and low, exactly three horizontally stacked rounded rings. Calm realistic lifestyle photograph on location. Show this one planter in full centered at about 56% of the image width. On a deep honed limestone window ledge in a quiet apartment with soft out-of-focus greenery through the window, dark wood window frame along one edge. A delicate low feathery fern with natural irregular fronds is planted in soil inside. Crisp subtle horizontal FDM print texture. Window light from the upper left, soft cast shadows to the right. Dark potting soil, organic foliage with natural imperfections, muted greens, varied veins, imperfect leaves, believable botanical growth, no artificial shadow patterns on pot. Leave generous breathing room around all foliage and planter, all edges visible. Understated interiors magazine, quiet asymmetry. High fidelity unretouched photography, neutral color balance. No typography, logos, marks, props beyond those specified, no CGI, gloss, pottery, oversaturation or artificial sharpening.

</details>

## Empty shopping bag

`src/components/storefront/images/empty-bag.webp` is a decorative linocut-style illustration for the empty drawer and `/carrito`. The built-in OpenAI ImageGen tool created it (exec-c103dbb4-91bf-41b5-baa8-5c47614b4a64). Exported as a transparent WebP at quality 92. The illustrated bag is not a packaging specification.

<details>
<summary>Illustration prompt</summary>

Create a single, original, exquisitely art-directed spot illustration for the empty shopping bag page of an independent Mexican botanical design studio. A BEAUTIFUL mid-century artisan linocut and screenprint, restricted ink palette: deep muted forest green #35483D, sage olive #A5AF96, honey sand #D8C6AC, pale ivory and one small accent in muted clay #C58970. Transparent background everywhere around the illustration.
A single sculptural tall ivory kraft shopping bag, viewed three-quarter from slightly above, softly folded gusset on the right. A perfectly formed single horizontal oval die-cut handle opening through the paper near the top, no straps or cords. Crisp clean geometry, all edges and folds connected. A bold and very beautiful stylized plant shadow printed in forest and sage ink wraps across the lower part of the bag: large simple, carved, overlapping oval leaves on a single connected graceful stem, delicate thin ivory-cut veins. No logo. The bag is empty. A slender real botanical cutting with a few leaves lies horizontally on the ground just in front and to the right of the bag. Behind the bag a large flat muted apricot clay sun disk partially occluded by the bag to the upper left. Restrained horizontal inky hatched contact shadow beneath the bag extending to the right. Everything connected, visually grounded and carefully balanced. Light, tactile, screen printed ink stipple, woodcut hatching, deliberate negative space. Very high-end graphic editorial illustration with a quiet poetic feel, strong simple silhouette legible at 220 px. Fill the square canvas with the centered, compact vignette, leaving only 6 percent margins all around. No text, no letters, no wordmark, no face, no scattered flourishes, no border, no frame, no rectangular print background, no gradients, no photorealism, no 3D.

</details>
