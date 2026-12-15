import SongItem from "./SongItem";

function RecentsList(props) {
    const recentSongs = props["recentSongs"] || [];
    const onAdd = props["onAdd"];

    return (
        <div className="recents">
            <h2>Jordan's recent listens</h2>
            <div className="recentsList">
                {recentSongs.map(function(song) { 
                    // get all the songs from da api and put em in a list
                    return (
                        <div key={song["id"]}>
                            {/* allow to add to personal list via button */}
                            <SongItem song={song} buttonText="Add" onAction={onAdd}/> 
                        </div>
                    );
                })}
            </div>
        </div>
    )
}

export default RecentsList