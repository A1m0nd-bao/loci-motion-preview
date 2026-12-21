# Profile video integration

Use a sized parent for the profile header and place the video inside it. The parent owns the height. The video must not use intrinsic height or `height:auto`.

```html
<link rel="stylesheet" href="profile-video-shell.css">
<div class="sipplay-profile-video-shell" data-layout="web">
  <video muted loop playsinline preload="metadata" aria-hidden="true">
    <source media="(max-width: 620px)" src="mobile.mp4" type="video/mp4">
    <source src="web.mp4" type="video/mp4">
  </video>
  <div class="profile-content">…profile UI…</div>
</div>
```

The default `cover` mode fills the stage at every viewport ratio and removes the black letterbox seam. The web and mobile preview stages keep their native ratios. For a host that must preserve every pixel of the wide composition, add `data-fit="contain"` and keep the stage background at `#110b12`.

Required host rules are `position:relative`, `overflow:hidden`, and an explicit height or `aspect-ratio`. Avoid `height:auto` on the video, because the two source ratios differ.
