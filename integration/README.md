# Profile video integration

The background layer must belong to the whole profile page. This keeps it behind the top action row, including the `Invite & Rewards` button and balance pills.

```html
<link rel="stylesheet" href="profile-video-shell.css">
<div class="sipplay-profile-page">
  <div class="sipplay-profile-video-shell" data-layout="web" data-cover-topbar>
    <video muted loop playsinline preload="metadata" aria-hidden="true">
      <source media="(max-width: 620px)" src="mobile.mp4" type="video/mp4">
      <source src="web.mp4" type="video/mp4">
    </video>
  </div>
  <header class="profile-topbar">…Invite &amp; Rewards…</header>
  <main class="profile-main">…profile UI…</main>
</div>
```

`data-cover-topbar` makes the video layer fill the entire profile page from the top edge. The content stays above it, and the video cannot intercept clicks. The page itself owns the height. Do not use intrinsic video height or `height:auto`.

For a standalone profile header without a top action row, use the same shell without `.sipplay-profile-page`. Its default `cover` mode fills the stage at every viewport ratio. The web and mobile preview stages keep their native ratios.

For a host that must preserve every pixel of the very-wide web composition, add `data-fit="contain"` and keep the stage background at `#110b12`.
