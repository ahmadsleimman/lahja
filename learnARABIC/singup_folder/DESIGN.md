# Design System Philosophy: The Modern Manuscript

This design system is a bespoke framework crafted for a premium Arabic learning experience. It moves away from the "software-as-a-service" aesthetic toward a "High-End Editorial" experience. It treats the interface as an architectural space—combining the weight of traditional scholarship with the airy, breathable movement of modern digital design.

### 1. Creative North Star: The Modern Manuscript
The "Modern Manuscript" serves as our guiding principle. It balances the deep, authoritative **Primary Teal** (`#004d53`) against a warm, intellectual **Surface Cream** (`#fbf9f4`). We reject the rigid, boxed-in nature of standard grids in favor of intentional asymmetry, layered depth, and typography that demands attention. 

The experience should feel like flipping through a luxury publication: expensive, curated, and profoundly calm.

---

### 2. Color & Atmospheric Tones

Our palette is rooted in natural pigments. The interplay between the deep teals and the soft creams provides a sophisticated backdrop for focused learning.

*   **Surface Hierarchy & Nesting:** We define depth through tonal shifts rather than lines.
    *   **The Foundation:** Use `surface` (`#fbf9f4`) for the main canvas.
    *   **Layering:** For high-focus areas like lesson modules or login cards, use `surface_container_lowest` (`#ffffff`) to create a "lifted" paper effect.
    *   **Recession:** Use `surface_container_low` (`#f5f3ee`) for secondary sidebar elements or utility sections to make them sit "behind" the primary content.
*   **The "No-Line" Rule:** 1px solid borders are strictly prohibited for sectioning content. Boundaries must be defined by the shift from one `surface_container` tier to another. 
*   **The "Glass & Gradient" Rule:** To introduce "soul" into the UI, main CTAs and hero headers should utilize a subtle linear gradient transitioning from `primary` (`#004d53`) to `primary_container` (`#00676f`). For floating navigation bars, use semi-transparent `surface_bright` with a `20px` backdrop-blur to create a "frosted glass" look.

---

### 3. Sophisticated Typography

We utilize **Manrope** across all scales. Its geometric nature provides a modern, expert feel that complements the fluid lines of Arabic calligraphy often found in the platform's content.

*   **The Power Scale:** 
    *   Use `display-lg` (3.5rem) for high-impact welcome screens, utilizing tight letter-spacing (-0.02em).
    *   `headline-md` (1.75rem) serves as the standard for lesson titles, providing an authoritative hierarchy.
    *   `body-lg` (1rem) is the workhorse, optimized for long-form reading with a generous 1.6 line-height.
*   **Editorial Intent:** Do not center-align everything. Use intentional left-alignment for Latin text and right-alignment for Arabic to create a dynamic, asymmetrical layout that feels custom-built rather than templated.

---

### 4. Elevation & Depth: Tonal Layering

Traditional drop shadows are too "digital." We use Ambient Depth to make the interface feel tactile.

*   **The Layering Principle:** Depth is achieved by "stacking." For example, a `surface_container_lowest` card sitting on a `surface_container` background creates a natural, soft lift.
*   **Ambient Shadows:** When an element must "float" (like a dropdown or a modal), use a highly diffused shadow: `box-shadow: 0 20px 40px rgba(0, 77, 83, 0.06)`. Note the use of the `primary` teal tint in the shadow—this mimics natural light passing through the brand's atmosphere.
*   **The "Ghost Border" Fallback:** If a container requires definition against an identical background color, use a "Ghost Border": `1px solid` using the `outline_variant` token at **15% opacity**.

---

### 5. Signature Components

#### Buttons & Interaction
*   **Primary:** A solid `primary` (`#004d53`) fill with `on_primary` text. Use a subtle `xl` (0.75rem) corner radius. On hover, transition to the `primary_container` gradient.
*   **Secondary:** No fill. Use a `ghost border` (15% opacity `outline`) with `primary` text. This ensures the primary action remains the focal point.
*   **Motion:** Buttons should utilize a subtle "scale-down" effect on click (0.98) to provide tactile feedback.

#### Input Fields (The Professional Login)
The login experience must feel effortless.
*   **Style:** Inputs should use `surface_container_lowest` with a very subtle `outline_variant` ghost border. 
*   **States:** On focus, the border opacity should increase, and a subtle `surface_tint` glow should emanate from the bottom of the field.
*   **Motion:** As the user moves from "Email" to "Password," use a staggered "fade-and-slide" animation for labels to create a sense of forward momentum.

#### Cards & Lists
*   **The Rule of Space:** Cards are never separated by lines. Use the spacing scale (minimum 24px) or a background shift to `surface_container_high`.
*   **Asymmetry:** For lesson cards, place the icon/image off-center to create a modern, editorial rhythm.

---

### 6. Do’s and Don'ts

#### Do:
*   **Do** use expansive whitespace. If it feels like "too much," it is likely just enough.
*   **Do** use `tertiary` (`#50442c`) for small "Expert" or "Certified" tags—the warm brown provides a premium, scholarly contrast to the teal.
*   **Do** ensure all transitions are at least `300ms` with a "cubic-bezier(0.4, 0, 0.2, 1)" easing to ensure a smooth, premium feel.

#### Don't:
*   **Don't** use pure black for text. Always use `on_surface` (`#1b1c19`) to maintain the "ink on paper" softness.
*   **Don't** use standard "Material Design" shadows. They are too heavy and break the "Modern Manuscript" lightness.
*   **Don't** crowd the interface. Every element must have a functional or editorial reason to exist. If it's just "filling space," delete it.

---

### 7. Motion & Transition: The "Breathe" Effect

For the login and onboarding flows, elements should not just "appear." 
*   **Entrance:** Use a staggered Y-axis slide (20px) combined with a soft opacity fade.
*   **Sense of Motion:** When a user logs in, the background should subtly scale (1.05x to 1.0x) over 800ms, giving the impression that the user is "entering" a space of learning.