const SONG_LIST_NAVIGATION_KEYS = ["ArrowDown", "ArrowUp", "Home", "End"];

/**
 * Enables ArrowUp, ArrowDown, Home, and End keyboard navigation across
 * song action buttons within a song list.
 */
export function handleSongListKeyDown(event) {
    if (!SONG_LIST_NAVIGATION_KEYS.includes(event.key)) {
        return;
    }

    const buttons = Array.from(
        event.currentTarget.querySelectorAll('[data-song-action="true"]')
    );
    if (buttons.length === 0) {
        return;
    }

    const currentIndex = buttons.indexOf(event.target);
    if (currentIndex === -1) {
        return;
    }

    event.preventDefault();

    let nextIndex = currentIndex;
    if (event.key === "ArrowDown") {
        nextIndex = Math.min(currentIndex + 1, buttons.length - 1);
    } else if (event.key === "ArrowUp") {
        nextIndex = Math.max(currentIndex - 1, 0);
    } else if (event.key === "Home") {
        nextIndex = 0;
    } else if (event.key === "End") {
        nextIndex = buttons.length - 1;
    }

    buttons[nextIndex].focus();
}
