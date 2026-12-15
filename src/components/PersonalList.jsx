import { useState } from "react"

import SongItem from "./SongItem"

// get all the links
function collectUrls(songs) { 
    const urls = []; // start with an empty array

    for (let i=0; i<songs.length; i=i+1) {
        const song = songs[i]; // go through each song in the list
        const url = song["spotifyUrl"]; // the metadata from Music, not from the json!!!!!!
        if (url) { // if it has a link, add it ot the array!
            urls.push(url);
        }
    }
    return urls;
}

function PersonalList(props) {
    const savedSongs = props["savedSongs"] || [];
    const onRemove = props["onRemove"];

    const[status, setStatus] = useState(""); // so we can say we copied or not

    // console.log("PersonalList ids:", savedSongs.map(function (song, index) {
    //     return { index: index, id: song && song["id"], title: song && song["title"] };
    // }));

    function handleRemoveClick(song) {
        setStatus("");
        if (onRemove) {
            onRemove(song);
        }
    }

    async function handleCopyLinks() {
        const urls = collectUrls(savedSongs); // get all the urls available

        if (urls.length == 0) {
            setStatus("No Spotify links to copy yet."); // if none, say so
            return;
        }

        const textToCopy = urls.join("\n"); // all the urls put together! (newline separator)

        try {
            await navigator.clipboard.writeText(textToCopy); // copy! https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
            setStatus("Copied " + urls.length + " of " + savedSongs.length + " songs (which have Spotify links available).")
        } catch (error) {
            setStatus("Could not copy links.");
        }
    }

    return (
        <div className="PersonalList">
            <h2>Your List</h2>
            <div className="copyLinks">
                <button type="button" onClick={handleCopyLinks}>Copy available Spotify links</button>
                <p>You can copy and paste these links into a Spotify playlist to add them. {status}</p>
            </div>

            {savedSongs.length == 0 ? (<p>Your list is empty.</p>) : ( // say there are no songs to copy from OR
                <ul className="personalSongs">
                    {savedSongs.map(function (song) { // put all the song items in a list
                        return (
                            <li key={song["id"]}>
                                <SongItem song={song} buttonText="Remove" onAction={handleRemoveClick}/>
                            </li>
                        );
                    })}
                </ul>
            )}

        </div>
    )
}

export default PersonalList