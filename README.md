# TikTok Usability Redesign — Concept

**Live demo:** https://judithlopezz98.github.io/tiktok-usability-redesign/

A personal concept redesign of the TikTok mobile app focused on usability, navigation and accessibility. It keeps TikTok's visual identity — black background, white text, cyan `#25F4EE` and pink `#FE2C55` accents, and the musical-note logo — while making the parts that are hardest to find or understand calm, labelled and easy to scan. Designed by Judith Lopez, prototyped as a navigable 390×844 mobile web app.

## Problems this concept solves

- **TikTok Shop orders are hard to find.** "My orders" now sits at the top of the Shop hub and on the profile, with a plain-language delivery timeline, tracking number, returns and seller messaging in one place.
- **Shop notifications live in a separate, confusing place.** The inbox is split into three clear tabs: **Friends** (personal DMs), **Shops** (order updates and seller messages) and **System** (security and app alerts in plain language). Personal messages no longer mix with brands and shops.
- **Stories mix friends, verified accounts and live streams.** The stories tray can be filtered by All, Friends, Verified and Live, and every story states its type, its exact unwatched count or LIVE status, and a caption line. Ring segments show watched vs. unwatched without relying on colour alone.
- **Navigation is icon-only and badges are cryptic.** The bottom bar keeps visible labels (Home, Shop, Create, Inbox, Profile), badges say what they count ("2 orders", "3 new"), and Home has a clear Shop entry with an orders shortcut.
- **Accessibility is buried.** Captions are on by default and labelled on every video and thumbnail, body text starts at 16px, touch targets are at least 44px, contrast meets WCAG AA, and an Accessibility screen offers text size, reduce motion, captions, high contrast and haptic feedback — all working in this prototype.

## What's inside

- Home feed with Following / For You / Live tabs, stories and Shop shortcuts, labelled like/reply/save/share actions and captions
- Filterable stories tray (All / Friends / Verified / Live)
- TikTok Shop hub with orders first, category filters, product search and a working cart counter
- Order detail with status timeline, copyable tracking number, return and message-seller actions
- Inbox with Friends / Shops / System tabs
- Create screen with clip lengths, camera flip, live auto-captions and a working record timer
- Profile with orders shortcut, display settings and Videos / Saved / Liked tabs
- Accessibility settings that actually apply to the prototype

## Tech

Plain HTML, CSS and JavaScript. No build step. Open `index.html` or visit the live demo. Deep links work too, for example `#shop`, `#inbox`, `#order`, `#stories` and `#accessibility`.

## Note

Personal concept by Judith Lopez for portfolio purposes. Not affiliated with, endorsed by, or connected to TikTok or ByteDance.
