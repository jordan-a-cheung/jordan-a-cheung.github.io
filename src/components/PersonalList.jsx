import SongItem from "./SongItem"
import { handleSongListKeyDown } from "../utils/songListNavigation"

function PersonalList({
    savedSongs = [],
    onRemove,
    pendingRemoveIds = [],
    copyStatus = "",
    onCopyLinks,
    shortcutsEnabled = false,
    isActiveList = false,
    selectedIndex = null,
    onSelectSong,
}) {
    return (
        <section
            className={isActiveList ? "PersonalList list-section--active" : "PersonalList"}
            aria-labelledby="personal-list-heading"
        >
            <div className="list-heading-row">
                <h2 id="personal-list-heading" tabIndex={-1}>Your list</h2>
                {isActiveList && (
                    <span className="active-list-badge" aria-hidden="true">
                        Shortcuts 1–0
                    </span>
                )}
            </div>
            <div className="copyLinks">
                <button
                    type="button"
                    onClick={onCopyLinks}
                    aria-describedby={copyStatus ? "copy-links-status" : undefined}
                    aria-keyshortcuts={shortcutsEnabled ? "c" : undefined}
                >
                    Copy Spotify links
                </button>
                <p id="copy-links-status" role="status" aria-live="polite" aria-atomic="true">
                    {copyStatus}
                </p>
            </div>

            {savedSongs.length == 0 ? (
                <p id="personal-empty-state" tabIndex={-1}>Your list is empty.</p>
            ) : ( // say there are no songs to copy from OR
                <ul
                    className="personalSongs"
                    aria-labelledby="personal-list-heading"
                    onKeyDown={handleSongListKeyDown}
                >
                    {savedSongs.map(function (song, index) { // put all the song items in a list
                        const isPending = pendingRemoveIds.includes(song["id"]);
                        const shortcutNumber = isActiveList && index < 10
                            ? (index === 9 ? "0" : String(index + 1))
                            : null;
                        return (
                            <li key={song["id"]}>
                                <SongItem
                                    song={song}
                                    listName="personal"
                                    index={index}
                                    buttonText={isPending ? "Removing..." : "Remove"}
                                    actionAriaLabel={`Remove ${song["title"]} by ${song["artist"]} from your list`}
                                    isAriaDisabled={isPending}
                                    shortcutNumber={shortcutNumber}
                                    isSelected={isActiveList && selectedIndex === index}
                                    actionShortcutKey={shortcutsEnabled ? "r" : undefined}
                                    onFocusItem={function () {
                                        if (onSelectSong) {
                                            onSelectSong("personal", index);
                                        }
                                    }}
                                    onAction={isPending ? undefined : onRemove}
                                />
                            </li>
                        );
                    })}
                </ul>
            )}

        </section>
    )
}

export default PersonalList