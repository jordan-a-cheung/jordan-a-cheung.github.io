import { useId } from "react";

function SongItem(props) {
    const song = props["song"];
    const onAction = props["onAction"];
    const buttonText = props["buttonText"];
    const actionAriaLabel = props["actionAriaLabel"];
    const isAriaDisabled = Boolean(props["isAriaDisabled"]);
    const shortcutNumber = props["shortcutNumber"];
    const isSelected = Boolean(props["isSelected"]);
    const onFocusItem = props["onFocusItem"];
    const listName = props["listName"];
    const index = props["index"];
    const actionShortcutKey = props["actionShortcutKey"];
    const headingId = useId();

    function handleClick() {
        if (onAction) {
            onAction(song); // pass song object in!
        }
        // console.log("clicked add");
    }

    function handleFocus() {
        if (onFocusItem) {
            onFocusItem();
        }
    }

    const keyShortcuts = [
        shortcutNumber !== null && shortcutNumber !== undefined ? String(shortcutNumber) : null,
        isSelected && actionShortcutKey ? actionShortcutKey : null,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <article
            className={isSelected ? "SongItem SongItem--selected" : "SongItem"}
            aria-labelledby={headingId}
            onFocus={handleFocus}
        >
            {shortcutNumber !== null && shortcutNumber !== undefined ? (
                <span className="song-shortcut-badge" aria-hidden="true">
                    <kbd>{shortcutNumber}</kbd>
                </span>
            ) : null}
            <div className="SongDeets">
                <h3 id={headingId}>
                    <a
                        href={song["spotifyUrl"]}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${song["title"]} by ${song["artist"]} on Spotify (opens in new tab)`}
                    >
                        {song["title"]}
                    </a>
                </h3>
                <p>
                    by {song["artist"]}
                    {song["album"] ? <span className="song-album"> off <i>{song["album"]}</i></span> : null}
                </p>
                {/* <p>by <i>{song["artist"]}</i></p> {song["album"] ? <p className="song-album">off <i>{song["album"]}</i></p> : null}  */}
                {/* if there's an album, show title */}
               
            </div>
            <button
                type="button"
                data-song-action="true"
                data-song-list={listName}
                data-song-index={index}
                aria-label={actionAriaLabel || `${buttonText} ${song["title"]} by ${song["artist"]}`}
                aria-disabled={isAriaDisabled ? "true" : undefined}
                aria-keyshortcuts={keyShortcuts || undefined}
                onClick={handleClick}
            >
                {buttonText}
            </button>
        </article>
    )
}

export default SongItem