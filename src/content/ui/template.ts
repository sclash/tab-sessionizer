import { getStyles } from './styles.js';

export function getTemplate(): string {
  return `
            <style>${getStyles()}</style>
            <div class="container">
                <div class="help-modal">
                    <div class="help-title">Keyboard Shortcuts</div>
                    <div class="help-section">
                        <div class="help-section-title">Base Commands</div>
                        <div class="help-item"><kbd>Alt+W</kbd> <span>Open/Close the UI</span></div>
                        <div class="help-item"><kbd>Alt+N</kbd> <span>Add all open tabs to new session</span></div>
                        <div class="help-item"><kbd>Alt+T</kbd> <span>Add tab to session (then N if you want to creat a new session)</span></div>
                        <div class="help-item"><kbd>Ctrl+Shift+Q</kbd> <span>Deactivate sessions and close window</span></div>
                    </div>
                    <div class="help-section">
                        <div class="help-section-title">Navigation</div>
                        <div class="help-item"><kbd>j</kbd> <span>Move down</span></div>
                        <div class="help-item"><kbd>k</kbd> <span>Move up</span></div>
                    </div>
                    <div class="help-section">
                        <div class="help-section-title">Sessions</div>
                        <div class="help-item"><kbd>Enter</kbd> <span>Open session</span></div>
                        <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                        <div class="help-item"><kbd>l</kbd> <span>View session tabs</span></div>
                        <div class="help-item"><kbd>h</kbd> <span>Back to sessions</span></div>
                        <div class="help-item"><kbd>D</kbd> <span>Delete session and keep the Tabs open</span></div>
                        <div class="help-item"><kbd>dd</kbd> <span>Delete and Deactivate session &amp; close tabs</span></div>
                        <div class="help-item"><kbd>d</kbd> <span>Deactivate &amp; close tabs</span></div>
                        <div class="help-item"><kbd>r</kbd> <span>Rename session</span></div>
                        <div class="help-item"><kbd>s</kbd> <span>Toggle sort</span></div>
                    </div>
                    <div class="help-section">
                        <div class="help-section-title">Tabs</div>
                        <div class="help-item"><kbd>o</kbd> <span>Open tab</span></div>
                        <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                        <div class="help-item"><kbd>dd</kbd> <span>Remove tab from session</span></div>
                        <div class="help-item"><kbd>m</kbd> <span>Move tab to session</span></div>
                        <div class="help-item"><kbd>ff</kbd> <span>Search all tabs</span></div>
                    </div>
                    <div class="help-section">
                        <div class="help-section-title">Mode</div>
                        <div class="help-item"><kbd>i</kbd> <span>Insert mode (search)</span></div>
                        <div class="help-item"><kbd>ff</kbd> <span>Search all tabs</span></div>
                        <div class="help-item"><kbd>Esc</kbd> <span>Normal mode / Close</span></div>
                        <div class="help-item"><kbd>?</kbd> <span>Toggle help</span></div>
                    </div>
                </div>
                <div class="confirm-modal">
                    <div class="confirm-message"></div>
                    <div class="confirm-actions">
                        <span class="confirm-hint">Enter to confirm \u2022 Esc to cancel</span>
                    </div>
                </div>
                <div class="prompt-modal">
                    <div class="prompt-message"></div>
                    <div class="search-wrapper">
                        <input type="text" class="prompt-input" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <div class="prompt-actions">
                        <span class="prompt-hint">Enter to confirm \u2022 Esc to cancel</span>
                    </div>
                </div>
                <div class="palette">
                    <div class="header">
                        <div class="header-left">
                            <span class="header-title">Sessions</span>
                            <span class="active-session-badge"></span>
                        </div>
                        <div class="header-right">
                            <span class="view-indicator">SESSIONS</span>
                            <span class="mode-indicator">NORMAL</span>
                        </div>
                    </div>
                    <div class="search-wrapper">
                        <input class="search-input" placeholder="Search\u2026 (? for help, i for insert mode)" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <ul></ul>
                    <div class="toast">
                        <span class="icon"></span>
                        <span class="message"></span>
                    </div>
                    <div class="footer">
                        <span class="sort-indicator"></span>
                    </div>
                </div>
            </div>
        `;
}
