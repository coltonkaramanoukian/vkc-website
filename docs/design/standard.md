# VKC Design Standard

Dark only. Values come from brand/tokens.css.

## Colours (seven hex values)

| Token | Hex | Use |
|-------|-----|-----|
| `--vkc-floor` | `#0b0c0e` | page ground |
| `--vkc-label` | `#15171b` | panels, fields, header |
| `--vkc-ink` | `#eeede8` | body text |
| `--vkc-graphite` | `#a1a7b0` | field names, meta |
| `--vkc-hairline` | `#2c3037` | rules between rows |
| `--vkc-qc` | `#f0b323` | pressable items, fill line (one accent) |
| `--vkc-on-qc` | `#15171a` | text on qc background |

## Typography

- Titles: Archivo condensed, ALL CAPS.
- Field names: Plex Mono, ALL CAPS.
- Body: 17 px.

## Panels

- Class: `.placard`.
- Border: 1 px hairline.
- Radius: 20 px.
- No ink borders, no shadows.

## Buttons

- `.btn`, `.btn-primary` (one per view), `.btn-secondary`.
- Height: 44 px or taller.

## Forms

Every form shows **sending**, **sent**, **refused** and **failed** in words, and keeps what was typed.

## Content rule

No claim, number or date that content/*.json does not hold.
