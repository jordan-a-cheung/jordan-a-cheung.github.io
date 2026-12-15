import SongItem from "./SongItem";

function RecentsList(props) {
    const recentSongs = props["recentSongs"] || [];
    const onAdd = props["onAdd"];

    return (
        <div className="recents">
            <h2>Recent Listens</h2>
            <ul className="recentsList">
                {recentSongs.map(function(song) { 
                    // get all the songs from da api and put em in a list
                    return (
                        <li key={song["id"]}>
                            {/* allow to add to personal list via button */}
                            <SongItem song={song} buttonText="Add" onAction={onAdd}/> 
                        </li>
                    );
                })}
            </ul>
        </div>
    )
}

export default RecentsList