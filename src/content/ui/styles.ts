// Styling mirrors ~/dotfiles/quickshell/specs/STYLE.md and theme/Theme.qml:
// matte-black monochrome palette, 1px borders, 7px rounding, JetBrainsMono.
export const palette = {
  bg: '#000000',
  bgAlt: '#1e1e1e',
  fg: '#bebebe',
  fgMuted: '#8a8a8d',
  fgDim: '#555555',
  fgBright: '#eaeaea',
  border: '#2a2a2a',
  borderActive: '#3a3a3a',
  borderSelected: '#4a4a4a',
  warning: '#c63d3d',
  critical: '#D35F5F',
  bgCritical: '#631e1e',
  overlay: 'rgba(0, 0, 0, 0.6)',
} as const;

export function getStyles(): string {
  return `
            :host {
                /* theme/Theme.qml — matte-black palette */
                --bg:              ${palette.bg};
                --bg-alt:          ${palette.bgAlt};
                --fg:              ${palette.fg};
                --fg-muted:        ${palette.fgMuted};
                --fg-dim:          ${palette.fgDim};
                --fg-bright:       ${palette.fgBright};
                --border:          ${palette.border};
                --border-active:   ${palette.borderActive};
                --border-selected: ${palette.borderSelected};
                --warning:         ${palette.warning};
                --critical:        ${palette.critical};
                --bg-critical:     ${palette.bgCritical};
                --overlay:         ${palette.overlay};

                --radius:          7px;
                --radius-sm:       4px;
                --border-width:    1px;

                --pad-xs: 4px;
                --pad-s:  6px;
                --pad-m:  10px;
                --pad-l:  16px;
                --gap-s:  6px;
                --gap-m:  10px;

                --font: "JetBrainsMono Nerd Font", "JetBrains Mono", monospace;
                --font-size: 14px;
                --font-size-small: 11px;
                --dur-fast: 120ms;
                --dur: 220ms;
                --ease: cubic-bezier(0.215, 0.61, 0.355, 1);
            }

            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            .overlay {
                position: fixed;
                inset: 0;
                z-index: 2147483646;
                background: var(--overlay);
                pointer-events: none;
            }

            .container {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 2147483647;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 1.45;
                color: var(--fg);
                text-align: left;
                -webkit-font-smoothing: antialiased;
            }

            .palette {
                position: relative;
                background: var(--bg);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                width: min(600px, calc(100vw - 32px));
                max-height: min(560px, calc(100vh - 48px));
                display: flex;
                flex-direction: column;
                overflow: hidden;
                animation: palette-in var(--dur-fast) var(--ease);
            }

            @keyframes palette-in {
                from { opacity: 0; transform: translateY(4px); }
                to   { opacity: 1; transform: translateY(0); }
            }

            /* ── Header ─────────────────────────────────────────────── */
            .header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: var(--gap-m);
                padding: var(--pad-m) var(--pad-m) var(--pad-s);
                border-bottom: var(--border-width) solid var(--border);
                flex-shrink: 0;
            }

            .header-left {
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                min-width: 0;
            }

            .header-title {
                font-size: var(--font-size-small);
                font-weight: 600;
                color: var(--fg-muted);
                text-transform: uppercase;
                letter-spacing: 1.2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .active-session-badge {
                display: none;
                font-size: 10px;
                padding: 2px 6px;
                background: transparent;
                color: var(--fg-bright);
                border: var(--border-width) solid var(--border-selected);
                border-radius: var(--radius-sm);
                letter-spacing: 0.4px;
                white-space: nowrap;
                flex-shrink: 0;
            }

            .header-right {
                display: flex;
                align-items: center;
                gap: var(--pad-s);
                flex-shrink: 0;
            }

            .mode-indicator,
            .view-indicator {
                font-size: 10px;
                line-height: 1;
                padding: 4px 7px;
                border: var(--border-width) solid var(--border);
                border-radius: var(--radius-sm);
                font-weight: 600;
                letter-spacing: 1px;
                color: var(--fg-muted);
                background: transparent;
                transition: color var(--dur-fast) var(--ease),
                            background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            .view-indicator {
                color: var(--fg-dim);
            }

            .mode-indicator.insert {
                background: var(--fg-bright);
                border-color: var(--fg-bright);
                color: #000000;
            }

            /* ── Search field ───────────────────────────────────────── */
            .search-wrapper {
                position: relative;
                display: flex;
                align-items: center;
                flex-shrink: 0;
                margin: var(--pad-m);
                margin-bottom: var(--pad-s);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                background: transparent;
                transition: border-color var(--dur-fast) var(--ease);
            }

            .search-wrapper:focus-within,
            .search-wrapper:has(input.insert-mode) {
                border-color: var(--border-selected);
            }

            .search-wrapper:has(input.insert-mode) .search-icon {
                color: var(--fg);
            }

            .search-icon {
                position: absolute;
                left: 12px;
                top: 50%;
                transform: translateY(-50%);
                width: 16px;
                text-align: center;
                font-size: 15px;
                line-height: 1;
                color: var(--fg-muted);
                pointer-events: none;
            }

            input {
                flex: 1;
                width: 100%;
                min-width: 0;
                background: transparent;
                border: none;
                padding: 11px 12px;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 20px;
                color: var(--fg);
                outline: none;
            }

            .palette > .search-wrapper input,
            .palette > .search-wrapper pre.caret-block {
                padding-left: 36px;
            }

            input::placeholder {
                color: var(--fg-dim);
            }

            input.insert-mode {
                caret-color: transparent;
                color: transparent;
            }

            input.insert-mode::placeholder {
                color: transparent;
            }

            pre.caret-block {
                display: none;
                position: absolute;
                inset: 0;
                padding: 11px 12px;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 20px;
                color: var(--fg);
                white-space: pre;
                overflow: hidden;
                pointer-events: none;
                background: transparent;
                margin: 0;
            }

            input.insert-mode ~ pre.caret-block {
                display: block;
            }

            pre.caret-block > span {
                background-color: var(--fg-bright);
                color: #000000;
            }

            /* ── List ───────────────────────────────────────────────── */
            ul {
                list-style: none;
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                max-height: 360px;
                overflow-y: auto;
                overflow-x: hidden;
                padding: var(--pad-s);
                scrollbar-gutter: stable;
            }

            li {
                display: flex;
                align-items: center;
                padding: 8px 10px;
                gap: var(--gap-m);
                cursor: pointer;
                border-radius: var(--radius);
                border: var(--border-width) solid transparent;
                background: transparent;
                transition: background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            li:hover {
                background: var(--bg-alt);
            }

            li.active {
                background: var(--bg-alt);
                border-color: var(--border-selected);
            }

            li.empty-message {
                color: var(--fg-dim);
                justify-content: center;
                cursor: default;
                font-size: var(--font-size-small);
                padding: 24px var(--pad-m);
            }

            li.empty-message:hover {
                background: transparent;
                border-color: transparent;
            }

            .session-info,
            .tab-info {
                flex: 1;
                min-width: 0;
            }

            .session-name {
                font-size: var(--font-size);
                font-weight: 500;
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                transition: color var(--dur-fast) var(--ease);
            }

            li.active .session-name {
                color: var(--fg-bright);
            }

            .session-meta {
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                margin-top: 2px;
                font-size: var(--font-size-small);
                color: var(--fg-muted);
                white-space: nowrap;
                overflow: hidden;
            }

            .session-badge {
                display: none;
                font-size: 9px;
                line-height: 1;
                padding: 2px 5px;
                border-radius: 3px;
                border: var(--border-width) solid var(--border);
                font-weight: 600;
                letter-spacing: 0.8px;
                flex-shrink: 0;
            }

            .session-badge.active,
            .session-badge.open {
                display: inline-block;
            }

            .session-badge.active {
                color: var(--fg-bright);
                border-color: var(--border-selected);
            }

            .session-badge.open {
                color: var(--fg-muted);
                border-color: var(--border);
            }

            /* ── Favicons ───────────────────────────────────────────── */
            .favicon {
                width: 18px;
                height: 18px;
                border-radius: 4px;
                flex-shrink: 0;
                object-fit: contain;
                border: var(--border-width) solid var(--border);
                background: var(--bg-alt);
            }

            .tab-preview {
                display: flex;
                align-items: center;
                gap: var(--pad-xs);
                flex-shrink: 0;
            }

            .tab-preview img {
                width: 16px;
                height: 16px;
                border-radius: 3px;
                object-fit: contain;
                border: var(--border-width) solid var(--border);
                background: var(--bg-alt);
            }

            .more-tabs {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                margin-left: var(--pad-xs);
            }

            .tab-title {
                font-size: var(--font-size);
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            li.active .tab-title {
                color: var(--fg-bright);
            }

            .tab-url {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                margin-top: 2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .session-tag {
                font-size: 10px;
                line-height: 1;
                padding: 3px 7px;
                background: transparent;
                color: var(--fg-muted);
                border: var(--border-width) solid var(--border-selected);
                border-radius: var(--radius-sm);
                letter-spacing: 0.4px;
                white-space: nowrap;
                flex-shrink: 0;
                max-width: 140px;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* ── Custom scrollbar ───────────────────────────────────── */
            ul::-webkit-scrollbar,
            .help-body::-webkit-scrollbar {
                width: 10px;
            }

            ul::-webkit-scrollbar-track,
            .help-body::-webkit-scrollbar-track {
                background: transparent;
                margin: var(--pad-xs) 0;
            }

            ul::-webkit-scrollbar-thumb,
            .help-body::-webkit-scrollbar-thumb {
                background-color: var(--border-active);
                background-clip: padding-box;
                border: 3px solid transparent;
                border-radius: 999px;
                transition: background-color var(--dur-fast) var(--ease);
            }

            ul:hover::-webkit-scrollbar-thumb,
            .help-body:hover::-webkit-scrollbar-thumb {
                background-color: var(--fg-dim);
            }

            ul::-webkit-scrollbar-thumb:hover,
            .help-body::-webkit-scrollbar-thumb:hover {
                background-color: var(--fg-muted);
                border-width: 2px;
            }

            ul::-webkit-scrollbar-corner,
            .help-body::-webkit-scrollbar-corner {
                background: transparent;
            }

            /* ── Footer ─────────────────────────────────────────────── */
            .footer {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: var(--gap-m);
                padding: var(--pad-s) var(--pad-m);
                border-top: var(--border-width) solid var(--border);
                flex-shrink: 0;
            }

            .footer-hints {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .sort-indicator {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                white-space: nowrap;
                flex-shrink: 0;
            }

            /* ── Toast ──────────────────────────────────────────────── */
            .toast {
                position: absolute;
                bottom: 52px;
                left: 50%;
                transform: translateX(-50%) translateY(6px);
                max-width: calc(100% - 32px);
                background: var(--bg);
                padding: var(--pad-s) var(--pad-m);
                border-radius: var(--radius);
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                opacity: 0;
                transition: opacity var(--dur) var(--ease),
                            transform var(--dur) var(--ease);
                pointer-events: none;
                border: var(--border-width) solid var(--border-active);
                z-index: 5;
            }

            .toast.show {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }

            .toast .icon {
                width: 16px;
                height: 16px;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                color: var(--fg-muted);
            }

            .toast .icon svg {
                width: 100%;
                height: 100%;
            }

            .toast .message {
                font-size: var(--font-size-small);
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* ── Modals ─────────────────────────────────────────────── */
            .help-modal,
            .confirm-modal,
            .prompt-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--bg);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                display: none;
                z-index: 10;
            }

            .help-modal.show {
                display: flex;
                flex-direction: column;
                animation: modal-in var(--dur-fast) var(--ease);
            }

            .confirm-modal.show,
            .prompt-modal.show {
                display: block;
                animation: modal-in var(--dur-fast) var(--ease);
            }

            @keyframes modal-in {
                from { opacity: 0; }
                to   { opacity: 1; }
            }

            .help-modal {
                padding: var(--pad-l);
                width: min(600px, calc(100vw - 32px));
                height: min(560px, calc(100vh - 48px));
                overflow: hidden;
            }

            .help-body {
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                overflow-y: auto;
                overflow-x: hidden;
                scrollbar-gutter: stable;
                padding-right: 2px;
            }

            .help-modal .search-wrapper {
                margin: 0 0 var(--pad-m);
                flex-shrink: 0;
            }

            .help-modal .search-wrapper input,
            .help-modal .search-wrapper pre.caret-block {
                padding-left: 36px;
            }

            .help-title {
                font-size: var(--font-size-small);
                font-weight: 600;
                color: var(--fg-muted);
                text-transform: uppercase;
                letter-spacing: 1.2px;
                margin-bottom: var(--pad-m);
                text-align: center;
                flex-shrink: 0;
            }

            .help-section {
                margin-bottom: var(--pad-m);
            }

            .help-section:last-child {
                margin-bottom: 0;
            }

            .help-section-title {
                font-size: 10px;
                font-weight: 600;
                color: var(--fg-dim);
                margin-bottom: var(--pad-xs);
                padding-left: var(--pad-s);
                text-transform: uppercase;
                letter-spacing: 1px;
            }

            .help-item {
                display: flex;
                align-items: center;
                gap: var(--gap-m);
                padding: 4px var(--pad-s);
                border: var(--border-width) solid transparent;
                border-radius: var(--radius);
                transition: background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            .help-item + .help-item {
                margin-top: 2px;
            }

            .help-item:hover {
                background: var(--bg-alt);
            }

            .help-item.selected {
                background: var(--bg-alt);
                border-color: var(--border-selected);
            }

            .help-item.selected kbd {
                border-color: var(--border-active);
            }

            .help-item.selected span {
                color: var(--fg);
            }

            .help-item kbd {
                background: transparent;
                border: var(--border-width) solid var(--border);
                padding: 2px 6px;
                border-radius: var(--radius-sm);
                font-size: var(--font-size-small);
                font-family: var(--font);
                color: var(--fg-bright);
                min-width: 30px;
                text-align: center;
                flex-shrink: 0;
            }

            .help-item span {
                font-size: 12px;
                color: var(--fg-muted);
            }

            .help-empty {
                min-height: 180px;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 24px var(--pad-m);
                text-align: center;
                font-size: var(--font-size-small);
                color: var(--fg-dim);
            }

            .help-footer {
                padding-top: var(--pad-s);
                margin-top: var(--pad-s);
                border-top: var(--border-width) solid var(--border);
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                text-align: center;
                flex-shrink: 0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            [hidden] {
                display: none !important;
            }

            .confirm-modal,
            .prompt-modal {
                padding: var(--pad-l);
                width: min(400px, calc(100vw - 48px));
            }

            .confirm-message,
            .prompt-message {
                font-size: var(--font-size);
                color: var(--fg);
                text-align: center;
                margin-bottom: var(--pad-l);
            }

            .confirm-actions,
            .prompt-actions {
                text-align: center;
            }

            .confirm-hint,
            .prompt-hint {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
            }

            .prompt-input {
                width: 100%;
                margin-bottom: var(--pad-m);
                border-radius: var(--radius);
                border: var(--border-width) solid var(--border-active) !important;
                padding: 10px 12px;
            }

            .prompt-modal pre.caret-block {
                padding: 11px 13px;
            }

            .prompt-input:focus {
                border-color: var(--border-selected) !important;
            }

            .prompt-modal .search-wrapper {
                margin: 0;
                border: none;
                border-radius: 0;
            }
        `;
}
