import SongItem from "./SongItem";
import { handleSongListKeyDown } from "../utils/songListNavigation";

function RecentsList({
    recentSongs = [],
    onAdd,
    onAlreadyAdded,
    isSongSaved,
    pendingAddIds = [],
    isLoading = false,
    error = null,
    shortcutsEnabled = false,
    isActiveList = false,
    selectedIndex = null,
    onSelectSong,
}) {
    return (
        <section
            className={isActiveList ? "recents list-section--active" : "recents"}
            aria-labelledby="recents-list-heading"
            aria-busy={isLoading ? "true" : undefined}
        >
            <div className="list-heading-row">
                <h2 id="recents-list-heading" tabIndex={-1}>Jordan's recent listens</h2>
                {isActiveList && (
                    <span className="active-list-badge" aria-hidden="true">
                        Shortcuts 1–0
                    </span>
                )}
            </div>
            {isLoading ? (
                <p role="status" aria-live="polite">Loading recent listens...</p>
            ) : error ? (
                <p role="alert" className="error">{error}</p>
            ) : recentSongs.length === 0 ? (
                <p>No recent listens with Spotify links were found.</p>
            ) : (
                <ul
                    className="recentsList"
                    aria-labelledby="recents-list-heading"
                    onKeyDown={handleSongListKeyDown}
                >
                    {recentSongs.map(function (song, index) {
                        // get all the songs from da api and put em in a list
                        const alreadySaved = isSongSaved ? isSongSaved(song) : false;
                        const isPending = pendingAddIds.includes(song["id"]);
                        const shortcutNumber = isActiveList && index < 10
                            ? (index === 9 ? "0" : String(index + 1))
                            : null;
                        return (
                            <li key={song["id"]}>
                                {/* allow to add to personal list via button */}
                                <SongItem
                                    song={song}
                                    listName="recents"
                                    index={index}
                                    buttonText={alreadySaved ? "Added" : isPending ? "Adding..." : "Add"}
                                    actionAriaLabel={
                                        alreadySaved
                                            ? `${song["title"]} by ${song["artist"]} is already in your list`
                                            : `Add ${song["title"]} by ${song["artist"]} to your list`
                                    }
                                    isAriaDisabled={alreadySaved || isPending}
                                    shortcutNumber={shortcutNumber}
                                    isSelected={isActiveList && selectedIndex === index}
                                    actionShortcutKey={shortcutsEnabled ? (alreadySaved ? "r" : "a") : undefined}
                                    onFocusItem={function () {
                                        if (onSelectSong) {
                                            onSelectSong("recents", index);
                                        }
                                    }}
                                    onAction={isPending ? undefined : alreadySaved ? onAlreadyAdded : onAdd}
                                />
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    )
}

export default RecentsList