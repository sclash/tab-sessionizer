export function getStyles(): string {
  return `
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            .container {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 2147483647;
                font-family: "JetBrainsMono Nerd Font", monospace;
            }

            .palette {
                background: #0f1117;
                border-radius: 12px;
                width: 600px;
                max-height: 500px;
                display: flex;
                flex-direction: column;
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                border: 1px solid #2d2d44;
                overflow: hidden;
            }

            .header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 16px;
                border-bottom: 1px solid #2d2d44;
                background: #16162a;
            }

            .header-left {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .header-title {
                font-size: 14px;
                font-weight: 600;
                color: #e2e8f0;
            }

            .active-session-badge {
                font-size: 10px;
                padding: 3px 8px;
                background: #22c55e;
                color: white;
                border-radius: 4px;
                font-weight: 500;
            }

            .header-right {
                display: flex;
                gap: 8px;
            }

            .mode-indicator, .view-indicator {
                font-size: 10px;
                padding: 3px 8px;
                border-radius: 4px;
                font-weight: 600;
                color: white;
            }

            .view-indicator {
                background: #3b82f6;
            }

            .search-wrapper {
                position: relative;
            }

            input {
                background: #0f0f1a;
                border: none;
                padding: 14px 16px;
                font-size: 14px;
                font-family: "JetBrainsMono Nerd Font", monospace;
                color: #e2e8f0;
                outline: none;
                border-bottom: 1px solid #2d2d44;
                width: 100%;
            }

            input::placeholder {
                color: #64748b;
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
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                padding: 14px 16px;
                font-size: 14px;
                font-family: "JetBrainsMono Nerd Font", monospace;
                color: #e2e8f0;
                white-space: pre;
                overflow: hidden;
                pointer-events: none;
                background: transparent;
                margin: 0;
                line-height: inherit;
            }

            input.insert-mode ~ pre.caret-block {
                display: block;
            }

            pre.caret-block > span {
                background-color: hsla(1, 1%, 100%, 1);
                color: #000;
            }

            ul {
                list-style: none;
                overflow-y: auto;
                max-height: 350px;
                padding: 8px;
            }

            li {
                display: flex;
                align-items: center;
                padding: 10px 12px;
                cursor: pointer;
                border-radius: 8px;
                gap: 12px;
                transition: background 0.15s;
            }

            li:hover {
                background: #2d2d44;
            }

            li.active {
                // background: #3b82f6;
                background: #2d2d44;
            }

            li.empty-message {
                color: #64748b;
                justify-content: center;
                cursor: default;
            }

            li.empty-message:hover {
                background: transparent;
            }

            .session-info {
                flex: 1;
                min-width: 0;
            }

            .session-name {
                font-size: 14px;
                font-weight: 500;
                color: #e2e8f0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .session-meta {
                font-size: 12px;
                color: #94a3b8;
                display: flex;
                align-items: center;
                gap: 8px;
                margin-top: 2px;
            }

            .active-badge {
                font-size: 9px;
                padding: 2px 6px;
                background: #22c55e;
                color: white;
                border-radius: 3px;
                font-weight: 600;
            }

            .open-badge {
                font-size: 9px;
                padding: 2px 6px;
                background: #3b82f6;
                color: white;
                border-radius: 3px;
                font-weight: 600;
            }

            .tab-preview {
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .tab-preview img {
                width: 16px;
                height: 16px;
                border-radius: 3px;
            }

            .more-tabs {
                font-size: 11px;
                color: #94a3b8;
                margin-left: 4px;
            }

            li > img {
                width: 20px;
                height: 20px;
                border-radius: 4px;
                flex-shrink: 0;
            }

            .tab-info {
                flex: 1;
                min-width: 0;
            }

            .tab-title {
                font-size: 14px;
                color: #e2e8f0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .tab-url {
                font-size: 12px;
                color: #64748b;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .session-tag {
                font-size: 10px;
                padding: 3px 8px;
                background: #7c3aed;
                color: white;
                border-radius: 4px;
                flex-shrink: 0;
            }

            .footer {
                padding: 8px 16px;
                border-top: 1px solid #2d2d44;
                background: #16162a;
            }

            .sort-indicator {
                font-size: 11px;
                color: #64748b;
            }

            .toast {
                position: absolute;
                bottom: 60px;
                left: 50%;
                transform: translateX(-50%) translateY(20px);
                background: #1e293b;
                padding: 10px 16px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 8px;
                opacity: 0;
                transition: all 0.3s;
                pointer-events: none;
                border: 1px solid #334155;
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
            }

            .toast .icon svg {
                width: 100%;
                height: 100%;
            }

            .toast .message {
                font-size: 13px;
                color: #e2e8f0;
            }

            .help-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #1a1a2e;
                border-radius: 12px;
                padding: 20px;
                width: 500px;
                max-height: 400px;
                overflow-y: auto;
                border: 1px solid #2d2d44;
                display: none;
                z-index: 10;
            }

            .help-modal.show {
                display: block;
            }

            .help-title {
                font-size: 16px;
                font-weight: 600;
                color: #e2e8f0;
                margin-bottom: 16px;
                text-align: center;
            }

            .help-section {
                margin-bottom: 16px;
            }

            .help-section-title {
                font-size: 12px;
                font-weight: 600;
                color: #94a3b8;
                margin-bottom: 8px;
                text-transform: uppercase;
            }

            .help-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 6px 0;
            }

            .help-item kbd {
                background: #2d2d44;
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 12px;
                font-family: "JetBrainsMono Nerd Font", monospace;
                color: #e2e8f0;
                min-width: 32px;
                text-align: center;
            }

            .help-item span {
                font-size: 13px;
                color: #94a3b8;
            }

            .confirm-modal, .prompt-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #1a1a2e;
                border-radius: 12px;
                padding: 24px;
                width: 400px;
                border: 1px solid #2d2d44;
                display: none;
                z-index: 10;
            }

            .confirm-modal.show, .prompt-modal.show {
                display: block;
            }

            .confirm-message, .prompt-message {
                font-size: 14px;
                color: #e2e8f0;
                text-align: center;
                margin-bottom: 20px;
            }

            .confirm-actions, .prompt-actions {
                text-align: center;
            }

            .confirm-hint, .prompt-hint {
                font-size: 12px;
                color: #64748b;
            }

            .prompt-input {
                width: 100%;
                margin-bottom: 16px;
                border-radius: 6px;
                border: 1px solid #2d2d44 !important;
            }
        `;
}
