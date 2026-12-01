# 3D Asset Inventory & Technical Specification

**Project**: Premium Immersive 3D Cafe Commerce Platform  
**Status**: Pending Asset Deposit (0 models in workspace at time of Phase 0 audit)  
**Author**: 3D WebGL / Three.js Specialist & Product Team  

---

## 1. Asset Inventory Register

The table below provides the registry schema required by Section 5 of the Master Development Prompt. When the downloaded 3D assets are placed into the project repository (`assets-source/`), each asset will be inspected for format, size, polygon complexity, texture channels, animations, orientation, and license validity before being converted into runtime WebGL assets.

| Asset ID / Name | Format | Size | Intended Usage | Optimization Strategy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| *[Pending Deposit]* Hero Coffee Cup | GLB / GLTF / FBX | TBD | **Hero Section**: Primary interactive coffee cup floating with realistic PBR materials, steam particle effect, and mouse-parallax rotation. | Draco compression (target < 2.5MB), KTX2/Basis textures, 15k-25k triangles max, Albedo/Roughness/Normal maps. | `Awaiting User Asset` |
| *[Pending Deposit]* Roasted Coffee Beans | GLB / OBJ | TBD | **Decorative & Scroll Interactivity**: Animated falling/tumbling coffee beans responding to GSAP ScrollTrigger across brand story. | Instanced mesh rendering (`<instancedMesh>`), shared single texture atlas, ultra-low poly per bean (< 500 tris). | `Awaiting User Asset` |
| *[Pending Deposit]* Espresso Machine / Pour-over Rig | GLB / BLEND | TBD | **Cafe Experience Section**: Interactive 3D mechanical brew visualizer showing craftsmanship and brewing methods. | Hierarchical mesh decomposition, Draco geometry, baked ambient occlusion, LOD 0 / LOD 1 switching. | `Awaiting User Asset` |
| *[Pending Deposit]* Artisanal Pastries (Croissant / Tart) | GLB / OBJ | TBD | **Menu / Product Detail Modal**: 360-degree interactive product inspection on food items. | Photogrammetry mesh decimation (from raw to ~10k tris), normal map projection, 1K PBR texture set. | `Awaiting User Asset` |
| *[Pending Deposit]* Cafe Interior Vignette / Environment | GLB / USDZ | TBD | **About / Ambience Section**: Stylized 3D architectural or booth view showcasing lighting, atmosphere, and seating. | Baked lightmaps, unlit/basic materials where appropriate to maintain 60 FPS, frustum culling. | `Awaiting User Asset` |

---

## 2. Section-to-3D-Asset Architectural Mapping

```mermaid
flowchart TD
    A[Website Entry Point] --> B[Hero Section]
    A --> C[Craft & Roast Story]
    A --> D[Interactive Menu]
    A --> E[Cafe Atmosphere]
    A --> F[Footer]

    B -->|Interactive Tilt & Steam| M1["Asset 1: Hero Coffee Cup (GLB)"]
    C -->|Scroll-Triggered Physics/Scatter| M2["Asset 2: Coffee Beans Cluster (InstancedMesh)"]
    D -->|360 Product Inspection Modal| M3["Asset 3: Drinks & Pastries (PBR Models)"]
    E -->|Atmospheric Vignette & Lighting| M4["Asset 4: Cafe Interior / Seating (Baked Scene)"]
    F -->|Subtle Idle Ambient Motion| M5["Asset 5: Minimal Floating Brand Icon / Bean"]
```

### Detailed Section Mapping:
1. **Hero Section (`apps/web/src/components/3d/HeroScene.tsx`)**:
   - **Role**: Visual centerpiece establishing the premium identity of the cafe.
   - **Behavior**: Slow ambient floating oscillation (sinusoidal levitation) + subtle cursor parallax interaction.
   - **Performance Budget**: Target ≤ 2.5 MB total asset payload; render loop throttled when out of viewport.

2. **Brand Story / Coffee Craft (`apps/web/src/components/3d/BeansScene.tsx`)**:
   - **Role**: Illustrating single-origin roasting craftsmanship.
   - **Behavior**: Scroll-driven path animation via GSAP ScrollTrigger. Beans disperse and converge dynamically as the user scrolls through roasting notes.
   - **Optimization**: Instanced rendering allows 50-100 beans to be drawn in a single WebGL draw call.

3. **Menu & Product Details (`apps/web/src/components/3d/ProductViewerModal.tsx`)**:
   - **Role**: Commercial conversion booster. Enables customers to inspect drinks and pastries in full 3D with customizable toppings/sizes.
   - **Behavior**: Orbit controls with restricted polar angles, zoom bounds, auto-rotation reset.

4. **Atmosphere / Table Reservation Preview (`apps/web/src/components/3d/AtmosphereScene.tsx`)**:
   - **Role**: Gives guests a sense of the cafe's physical seating layout and warm ambient lighting.

5. **Footer / Micro-interactions (`apps/web/src/components/3d/FooterAccent.tsx`)**:
   - **Role**: Elegant brand closure with minimal resource overhead.

---

## 3. WebGL Optimization & Asset Pipeline Guidelines

To guarantee the **LCP ≤ 2.5s** and **INP ≤ 200ms** targets mandated in Section 10 of the Master Development Prompt, every 3D asset must undergo the following pipeline before inclusion in the production bundle:

### 3.1 Asset Ingestion & Conversion Pipeline
1. **Raw Storage**: Raw source files (`.blend`, `.fbx`, `.obj`, high-poly `.gltf`) are preserved untouched in `assets-source/`.
2. **Decimation & Retopology**: High-poly meshes decimated to web-ready budgets (< 30,000 polygons per scene).
3. **PBR Texture Compression**:
   - Color textures: WebP / KTX2 Basis Universal compression.
   - Normal / Roughness / Metalness: Packed into ORM (Occlusion-Roughness-Metallic) composite channels.
   - Texture resolution: Maximum 2048x2048 for hero objects, 1024x1024 for secondary objects.
4. **Draco Geometry Compression**: Run via `gltf-pipeline` or `@gltf-transform/cli` with Draco compression level 7.
5. **Runtime Output**: Output stored in `apps/web/public/models/` as standardized `.glb` files.

### 3.2 Runtime Performance Controls
- **Pixel Ratio Clamping**: `Math.min(window.devicePixelRatio, 1.5)` — avoids high-DPI GPU exhaustion on Retina / 4K displays.
- **Lazy Loading**: All R3F Canvas components wrapped in `React.lazy()` and `next/dynamic` with `ssr: false`.
- **Viewport Visibility Throttling**: Use `react-intersection-observer` to completely unmount or pause the render loop (`frameloop="demand"`) when 3D canvases are outside the viewport.
- **Progressive Fallback**:
  - WebGL unsupported or context lost → Graceful degradation to high-resolution WebP photography.
  - `prefers-reduced-motion: reduce` → Disable rotational spin, scroll-trigger jumps, and particle physics, showing an elegant static frame.
  - Mobile devices (< 768px) → Disable dynamic real-time shadows, simplify lighting to Ambient + Directional light, and lower polygon LODs.

---

## 4. Next Step for 3D Assets

User will place their downloaded 3D assets into:
`c:\Users\BHAVYANG\3D_CAFE_Website\assets-source\`

Once placed, we will run the inspection script to populate polygon counts, material properties, and verify browser performance.
