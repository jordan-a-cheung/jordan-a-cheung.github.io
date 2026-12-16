import { useEffect, useRef } from "react";

function ShortcutsPanel({
    isOpen,
    shortcutsEnabled,
    onToggleOpen,
    onClose,
    onToggleEnabled,
}) {
    const triggerRef = useRef(null);
    const closeButtonRef = useRef(null);
    const previousFocusRef = useRef(null);
    const wasOpenRef = useRef(false);

    useEffect(function () {
        if (isOpen && !wasOpenRef.current) {
            previousFocusRef.current = document.activeElement;
            closeButtonRef.current?.focus();
        } else if (!isOpen && wasOpenRef.current) {
            const previous = previousFocusRef.current;
            previousFocusRef.current = null;
            if (previous && typeof previous.focus === "function" && document.contains(previous)) {
                previous.focus();
            } else {
                triggerRef.current?.focus();
            }
        }
        wasOpenRef.current = isOpen;
    }, [isOpen]);

    return (
        <div className="shortcuts-corner">
            {isOpen && (
                <aside
                    id="keyboard-shortcuts-panel"
                    className="shortcuts-panel"
                    role="region"
                    aria-labelledby="shortcuts-panel-title"
                >
                    <div className="shortcuts-panel-header">
                        <h2 id="shortcuts-panel-title">Keyboard shortcuts</h2>
                        <button
                            ref={closeButtonRef}
                            type="button"
                            className="shortcuts-close"
                            onClick={onClose}
                            aria-label="Close keyboard shortcuts panel"
                        >
                            Close
                        </button>
                    </div>
                    <p className="shortcuts-intro">
                        Optional shortcuts for navigating and managing songs:
                    </p>
                    <dl className="shortcuts-list">
                        <div className="shortcut-row">
                            <dt><kbd>i</kbd></dt>
                            <dd>Toggle this shortcuts guide</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>1</kbd>–<kbd>9</kbd>, <kbd>0</kbd></dt>
                            <dd>Select song 1–10 in the active list</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>↑</kbd> / <kbd>↓</kbd></dt>
                            <dd>Move selection in the active list</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>s</kbd> or <kbd>←</kbd> / <kbd>→</kbd></dt>
                            <dd>Switch between Your list and Recent listens</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>a</kbd></dt>
                            <dd>Add selected song to Your list</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>r</kbd></dt>
                            <dd>Remove selected song from Your list</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>o</kbd></dt>
                            <dd>Open selected song on Spotify</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>c</kbd></dt>
                            <dd>Copy Spotify links from Your list</dd>
                        </div>
                        <div className="shortcut-row">
                            <dt><kbd>Esc</kbd></dt>
                            <dd>Close panel or clear selection</dd>
                        </div>
                    </dl>
                    <label className="shortcuts-enable-toggle">
                        <input
                            type="checkbox"
                            checked={shortcutsEnabled}
                            onChange={function (e) {
                                onToggleEnabled(e.target.checked);
                            }}
                        />
                        <span>Enable single-key shortcuts</span>
                    </label>
                </aside>
            )}
            <button
                ref={triggerRef}
                type="button"
                className="shortcuts-toggle"
                aria-expanded={isOpen}
                aria-controls="keyboard-shortcuts-panel"
                aria-keyshortcuts={shortcutsEnabled ? "i" : undefined}
                aria-label={isOpen ? "Hide keyboard shortcuts" : "Show keyboard shortcuts"}
                onClick={onToggleOpen}
            >
                {isOpen ? "Hide shortcuts (i)" : "Shortcuts (i)"}
            </button>
        </div>
    );
}

export default ShortcutsPanel;
