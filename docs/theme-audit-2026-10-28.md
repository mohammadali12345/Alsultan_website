# Shopify theme audit (2026-10-28)

**Theme count:** 20 themes count toward Shopify's 20-theme limit. The development theme does not count. With the limit reached, no backup theme can be created, which blocks deploys (safety rule 11).

**Sources:**
- Admin `themes.json`, read-only, for dates.
- `shopify theme pull` of live and all 10 backups. Every file was compared, byte for byte, against three references:
  - (a) the live theme;
  - (b) every file version in Git history, 42 commits, with CRLF/LF normalised;
  - (c) the other backups.

## Content check of the backups
| Backup | Files | Same as live | In Git history | Only in other backups | **Unique** |
|---|---|---|---|---|---|
| 166520291426 (10-22) | 405 | 376 | 28 | 1 | **0** |
| 166564233314 (10-24) | 405 | 376 | 28 | 1 | **0** |
| 166565838946 (10-24 pre-motion) | 410 | 384 | 25 | 1 | **0** |
| 166587039842 (10-25 pre-phase3) | 412 | 384 | 27 | 1 | **0** |
| 166589235298 (10-25 pre-phase4) | 412 | 387 | 24 | 1 | **0** |
| 166605848674 (10-25 pre-phase5) | 414 | 391 | 22 | 1 | **0** |
| 166626328674 (10-26 pre-phase5.1) | 418 | 392 | 25 | 1 | **0** |
| 166644613218 (pre-Phase 6) | 418 | 394 | 23 | 1 | **0** |
| 166658375778 (pre-Refill) | 425 | 416 | 8 | 1 | **0** |
| 166671122530 (pre-Phase 7) | 427 | 422 | 5 | 0 | **0** |

**Notes on the check:**
- The single "only in other backups" file is the old `sections/header-group.json`. It is identical in all nine older backups, so any retained one preserves it.
- Differences between consecutive backups are theme code files only, all present in Git.
- `config/settings_data.json` in every backup equals live or a Git version.

## Classification
| ID | Name | Role | Created | Last updated | Class |
|---|---|---|---|---|---|
| 143709175906 | AlSultan - Approved Homepage Redesign | **live** | 2026-08-28 | 2026-10-27 20:00 (Phase 7 deploy) | 1 Must preserve |
| 166458294370 | Development (9b33e0-GWTN141-10) | development (not counted) | 2026-10-20 | 2026-10-27 21:25 | 1 Must preserve |
| 166671122530 | Backup-live-pre-Phase7-2026-10-27 | backup | 2026-10-27 | 2026-10-27 | 1 Must preserve (latest verified, Phase 7 rollback) |
| 166658375778 | Backup pre-Refill messaging (2026-10-27) | backup | 2026-10-27 | 2026-10-27 | 2 Important backup |
| 166644613218 | Backup pre-Phase 6 (2026-10-27) | backup | 2026-10-27 | 2026-10-27 | 2 Important backup |
| 166626328674 | AlSultan BACKUP Live 2026-10-26 pre-phase5.1 | backup | 2026-10-26 | 2026-10-26 | 2 Important backup |
| 166605848674 | AlSultan BACKUP Live 2026-10-25 pre-phase5 | backup | 2026-10-25 | 2026-10-25 | 2 Important backup |
| 166589235298 | AlSultan BACKUP Live 2026-10-25 pre-phase4 | backup | 2026-10-25 | 2026-10-25 | 3 Potentially obsolete |
| 166520291426 | AlSultan BACKUP 2026-10-22 | backup | 2026-10-22 | 2026-10-22 | 2 Important backup (oldest pre-redesign-work baseline) |
| **166564233314** | AlSultan BACKUP Live 2026-10-24 | backup | 2026-10-24 | 2026-10-24 | **4 Safe deletion candidate** |
| **166565838946** | AlSultan BACKUP Live 2026-10-24 pre-motion | backup | 2026-10-24 | 2026-10-24 | **4 Safe deletion candidate** |
| **166587039842** | AlSultan BACKUP Live 2026-10-25 pre-phase3 | backup | 2026-10-25 | 2026-10-25 | **4 Safe deletion candidate** |
| 143633449058 | Test_Design | old design test | 2026-08-25 | 2026-08-27 | 3 Potentially obsolete (owner review) |
| 141227786338 | Copy of AlSultan | old copy | 2026-04-28 | 2026-04-30 | 3 Potentially obsolete (owner review) |
| 140201001058 | AlSultan | previous store theme | 2026-03-04 | 2026-08-28 | 3 Potentially obsolete (owner review) |
| 140185632866 | al-sultancosmetics[v05] | old version | 2026-03-04 | 2026-09-15* | 3 Potentially obsolete (owner review) |
| 140156010594 | Al-sultancosmetics[v04] | old version | 2026-03-02 | 2026-09-15* | 3 Potentially obsolete (owner review) |
| 140005146722 | al-sultancosmetics [V03] | old version | 2026-02-23 | 2026-09-15* | 3 Potentially obsolete (owner review) |
| 139263737954 | Al Sultan Cosmetic | old theme | 2026-01-17 | 2026-09-15* | 3 Potentially obsolete (owner review) |
| 130998075490 | kalles | third-party theme | 2025-01-05 | 2026-09-15* | 3 Potentially obsolete (owner review) |
| 130983919714 | Dawn | Shopify stock theme | 2025-01-04 | 2026-09-15* | 3 Potentially obsolete (owner review) |

\* All seven of these show the same timestamp, 2026-09-15 22:38. That looks like a bulk platform update, not an edit.

**Why the old themes (2025-01 to 2026-08) aren't recommended for deletion:**
- They predate the Git repository.
- They may hold earlier designs or content only the owner can judge.
- They're likely obsolete, but that's the owner's call.

## Recommendation: delete these 3
1. **166564233314** "AlSultan BACKUP Live 2026-10-24". Differs from the 10-22 backup by one file (`assets/section-header.css`), which is in Git.
2. **166565838946** "AlSultan BACKUP Live 2026-10-24 pre-motion". All 410 files are in live, in Git, or in retained backups.
3. **166587039842** "AlSultan BACKUP Live 2026-10-25 pre-phase3". All 412 files are in live, in Git, or in retained backups.

**Why these three:**
- All three are intermediate snapshots from the middle of the redesign, with zero unique files.
- The retained neighbours on each side stay: the 10-22 baseline and pre-phase4.
- Deleting them frees 3 slots: 1 for today's pre-deploy backup, and 2 for future deploys.

Deletion is permanent. Not done without the owner's explicit approval.
