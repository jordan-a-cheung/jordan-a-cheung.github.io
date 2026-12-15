function SongItem(props) {
    const song = props["song"];
    const onAction = props["onAction"];
    const buttonText = props["buttonText"];

    function handleClick() {
        if(onAction) {
            onAction(song); // pass song object in!
        }
        // console.log("clicked add");
    }

    return (
        <div className="SongItem">
            <div className="SongDeets">
                <h3>{song["title"]}</h3>
                <p>
                    by {song["artist"]}
                    {song["album"] ? <span className="song-album"> off <i>{song["album"]}</i></span> : null}
                </p>
                {/* <p>by <i>{song["artist"]}</i></p> {song["album"] ? <p className="song-album">off <i>{song["album"]}</i></p> : null}  */}
                {/* if there's an album, show title */}
               
            </div>
            <button type="button" onClick={handleClick}>{buttonText}</button>
        </div>
    )
}

export default SongItem